package main

import (
	"context"
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/tls"
	"crypto/x509"
	"crypto/x509/pkix"
	"encoding/base64"
	"errors"
	"io"
	"math/big"
	"mime"
	"mime/quotedprintable"
	"net"
	"net/mail"
	"net/textproto"
	"strconv"
	"strings"
	"sync"
	"testing"
	"time"
)

// testCert is a self-signed certificate for 127.0.0.1 and a client pool trusting it.
func testCert(t *testing.T) (tls.Certificate, *x509.CertPool) {
	t.Helper()
	key, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	tmpl := &x509.Certificate{
		SerialNumber:          big.NewInt(1),
		Subject:               pkix.Name{CommonName: "smtp test"},
		IPAddresses:           []net.IP{net.IPv4(127, 0, 0, 1)},
		NotBefore:             time.Now().Add(-time.Hour),
		NotAfter:              time.Now().Add(time.Hour),
		KeyUsage:              x509.KeyUsageDigitalSignature | x509.KeyUsageCertSign,
		ExtKeyUsage:           []x509.ExtKeyUsage{x509.ExtKeyUsageServerAuth},
		BasicConstraintsValid: true,
		IsCA:                  true,
	}
	der, err := x509.CreateCertificate(rand.Reader, tmpl, tmpl, &key.PublicKey, key)
	if err != nil {
		t.Fatal(err)
	}
	cert, err := x509.ParseCertificate(der)
	if err != nil {
		t.Fatal(err)
	}
	pool := x509.NewCertPool()
	pool.AddCert(cert)
	return tls.Certificate{Certificate: [][]byte{der}, PrivateKey: key}, pool
}

// smtpServer is a minimal submission server for one test: EHLO, STARTTLS,
// AUTH PLAIN, MAIL, RCPT, DATA and QUIT.
type smtpServer struct {
	ln            net.Listener
	tls           *tls.Config
	implicit      bool
	offerSTARTTLS bool
	silent        bool // accepts the connection and never answers
	user, pass    string

	mu       sync.Mutex
	commands []string // verbs received, in order
	authOK   bool
	from     string
	rcpt     []string
	data     []byte
	plainCmd []string // verbs received before TLS
}

func startSMTP(t *testing.T, srv *smtpServer) (port int) {
	t.Helper()
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	srv.ln = ln
	t.Cleanup(func() { ln.Close() })
	go func() {
		for {
			conn, err := ln.Accept()
			if err != nil {
				return
			}
			go srv.serve(conn)
		}
	}()
	return ln.Addr().(*net.TCPAddr).Port
}

func (s *smtpServer) serve(conn net.Conn) {
	defer conn.Close()
	if s.silent {
		_, _ = io.Copy(io.Discard, conn)
		return
	}
	secure := false
	if s.implicit {
		tc := tls.Server(conn, s.tls)
		if tc.Handshake() != nil {
			return
		}
		conn, secure = tc, true
	}
	tp := textproto.NewConn(conn)
	reply := func(line string) { _ = tp.PrintfLine("%s", line) }
	reply("220 smtp.test ESMTP")
	for {
		line, err := tp.ReadLine()
		if err != nil {
			return
		}
		verb, arg, _ := strings.Cut(line, " ")
		verb = strings.ToUpper(verb)
		s.mu.Lock()
		s.commands = append(s.commands, verb)
		if !secure {
			s.plainCmd = append(s.plainCmd, verb)
		}
		s.mu.Unlock()

		switch verb {
		case "EHLO":
			reply("250-smtp.test")
			if !secure && s.offerSTARTTLS {
				reply("250-STARTTLS")
			}
			reply("250 AUTH PLAIN")
		case "STARTTLS":
			reply("220 ready")
			tc := tls.Server(conn, s.tls)
			if tc.Handshake() != nil {
				return
			}
			conn, secure = tc, true
			tp = textproto.NewConn(conn)
		case "AUTH":
			mech, initial, _ := strings.Cut(arg, " ")
			raw, _ := base64.StdEncoding.DecodeString(initial)
			parts := strings.Split(string(raw), "\x00")
			ok := strings.EqualFold(mech, "PLAIN") && len(parts) == 3 && parts[1] == s.user && parts[2] == s.pass
			s.mu.Lock()
			s.authOK = ok
			s.mu.Unlock()
			if ok {
				reply("235 2.7.0 authenticated")
			} else {
				reply("535 5.7.8 authentication failed")
			}
		case "MAIL":
			if !s.authOK {
				reply("530 5.7.0 authentication required")
				continue
			}
			s.mu.Lock()
			s.from = arg
			s.mu.Unlock()
			reply("250 ok")
		case "RCPT":
			s.mu.Lock()
			s.rcpt = append(s.rcpt, arg)
			s.mu.Unlock()
			reply("250 ok")
		case "DATA":
			reply("354 go ahead")
			data, err := tp.ReadDotBytes()
			if err != nil {
				return
			}
			s.mu.Lock()
			s.data = data
			s.mu.Unlock()
			reply("250 queued")
		case "QUIT":
			reply("221 bye")
			return
		default:
			reply("502 not implemented")
		}
	}
}

func (s *smtpServer) snapshot() smtpServer {
	s.mu.Lock()
	defer s.mu.Unlock()
	return smtpServer{commands: s.commands, authOK: s.authOK, from: s.from, rcpt: s.rcpt, data: s.data, plainCmd: s.plainCmd}
}

func mailerFor(port int, implicit bool, pool *x509.CertPool, password string) *SMTPMailer {
	return NewSMTPMailer(SMTPConfig{
		Host:        "127.0.0.1",
		Port:        port,
		Username:    "contact@klarlabs.test",
		Password:    password,
		ImplicitTLS: implicit,
		From:        &mail.Address{Name: "klarlabs.de", Address: "contact@klarlabs.test"},
		To:          &mail.Address{Address: "owner@klarlabs.test"},
		Timeout:     2 * time.Second,
		TLS:         &tls.Config{RootCAs: pool},
	}, func() time.Time { return time.Date(2026, 12, 6, 12, 0, 0, 0, time.UTC) })
}

var submission = Submission{
	Name:    `Jürgen "JG" Groß`,
	Email:   "juergen@example.org",
	Message: "Hello,\nthis line is alone:\n.\nand this one is long: " + strings.Repeat("x", 120) + "\nÜmlauts stay intact.",
}

func TestSMTPMailerDelivers(t *testing.T) {
	cert, pool := testCert(t)
	for _, implicit := range []bool{true, false} {
		t.Run("implicit TLS "+strconv.FormatBool(implicit), func(t *testing.T) {
			srv := &smtpServer{tls: &tls.Config{Certificates: []tls.Certificate{cert}}, implicit: implicit, offerSTARTTLS: !implicit, user: "contact@klarlabs.test", pass: "right"}
			port := startSMTP(t, srv)
			if err := mailerFor(port, implicit, pool, "right").Send(context.Background(), submission); err != nil {
				t.Fatal(err)
			}
			got := srv.snapshot()
			if !got.authOK {
				t.Error("did not authenticate")
			}
			for _, verb := range got.plainCmd {
				if verb == "AUTH" || verb == "MAIL" || verb == "DATA" {
					t.Errorf("sent %s before TLS", verb)
				}
			}
			if got.from != "FROM:<contact@klarlabs.test>" {
				t.Errorf("MAIL %s", got.from)
			}
			if len(got.rcpt) != 1 || got.rcpt[0] != "TO:<owner@klarlabs.test>" {
				t.Errorf("RCPT %v: only the owner may receive the message", got.rcpt)
			}
			checkMessage(t, got.data)
		})
	}
}

func checkMessage(t *testing.T, data []byte) {
	t.Helper()
	msg, err := mail.ReadMessage(strings.NewReader(string(data)))
	if err != nil {
		t.Fatalf("not a valid message: %v\n%s", err, data)
	}
	h := msg.Header
	if from, _ := h.AddressList("From"); len(from) != 1 || from[0].Address != "contact@klarlabs.test" {
		t.Errorf("From %v: must be the site's own mailbox", from)
	}
	if to, _ := h.AddressList("To"); len(to) != 1 || to[0].Address != "owner@klarlabs.test" {
		t.Errorf("To %v", to)
	}
	replyTo, err := h.AddressList("Reply-To")
	if err != nil || len(replyTo) != 1 || replyTo[0].Address != submission.Email || replyTo[0].Name != submission.Name {
		t.Errorf("Reply-To %v (%v), want the visitor", replyTo, err)
	}
	subject, err := new(mime.WordDecoder).DecodeHeader(h.Get("Subject"))
	if err != nil || subject != "klarlabs.de contact form: "+submission.Name {
		t.Errorf("Subject %q (%v)", subject, err)
	}
	for _, name := range []string{"Date", "Message-ID", "MIME-Version"} {
		if h.Get(name) == "" {
			t.Errorf("no %s header", name)
		}
	}
	if !strings.HasSuffix(h.Get("Message-ID"), "@klarlabs.test>") {
		t.Errorf("Message-ID %q", h.Get("Message-ID"))
	}
	if h.Get("Bcc") != "" || h.Get("Cc") != "" {
		t.Error("message has extra recipients")
	}
	for line := range strings.SplitSeq(string(data), "\n") {
		if len(line) > 998 {
			t.Errorf("line longer than RFC 5322 allows: %d", len(line))
		}
	}
	body, err := io.ReadAll(quotedprintable.NewReader(msg.Body))
	if err != nil {
		t.Fatal(err)
	}
	// The test server reads DATA with textproto, which turns CRLF into LF.
	want := "Name: " + submission.Name + "\nEmail: " + submission.Email + "\n\n" + submission.Message + "\n"
	if string(body) != want {
		t.Errorf("body\n%q\nwant\n%q", body, want)
	}
}

func TestSMTPMailerRefuses(t *testing.T) {
	cert, pool := testCert(t)
	serverTLS := &tls.Config{Certificates: []tls.Certificate{cert}}
	tests := []struct {
		desc     string
		srv      *smtpServer
		implicit bool
		pool     *x509.CertPool
		password string
		wantErr  error
	}{
		{"server offers no STARTTLS", &smtpServer{tls: serverTLS}, false, pool, "right", errNoStartTLS},
		{"untrusted certificate", &smtpServer{tls: serverTLS, offerSTARTTLS: true}, false, x509.NewCertPool(), "right", nil},
		{"untrusted certificate, implicit TLS", &smtpServer{tls: serverTLS, implicit: true}, true, x509.NewCertPool(), "right", nil},
		{"wrong password", &smtpServer{tls: serverTLS, offerSTARTTLS: true}, false, pool, "wrong", nil},
	}
	for _, tt := range tests {
		t.Run(tt.desc, func(t *testing.T) {
			tt.srv.user, tt.srv.pass = "contact@klarlabs.test", "right"
			port := startSMTP(t, tt.srv)
			err := mailerFor(port, tt.implicit, tt.pool, tt.password).Send(context.Background(), submission)
			if err == nil {
				t.Fatal("delivered")
			}
			if tt.wantErr != nil && !errors.Is(err, tt.wantErr) {
				t.Errorf("error %v, want %v", err, tt.wantErr)
			}
			got := tt.srv.snapshot()
			for _, verb := range got.plainCmd {
				if verb == "AUTH" {
					t.Error("sent credentials without TLS")
				}
			}
			if got.data != nil {
				t.Error("message was delivered")
			}
		})
	}
}

func TestSMTPMailerTimesOut(t *testing.T) {
	_, pool := testCert(t)
	port := startSMTP(t, &smtpServer{silent: true})
	m := mailerFor(port, false, pool, "right")
	m.cfg.Timeout = 300 * time.Millisecond
	start := time.Now()
	if err := m.Send(context.Background(), submission); err == nil {
		t.Fatal("delivered to a server that never answers")
	}
	if elapsed := time.Since(start); elapsed > 2*time.Second {
		t.Fatalf("took %v, want about the 300ms timeout", elapsed)
	}
}
