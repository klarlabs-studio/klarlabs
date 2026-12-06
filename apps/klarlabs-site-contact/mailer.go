package main

import (
	"bytes"
	"context"
	"crypto/rand"
	"crypto/tls"
	"encoding/hex"
	"errors"
	"fmt"
	"mime"
	"mime/quotedprintable"
	"net"
	"net/mail"
	"net/smtp"
	"strconv"
	"strings"
	"time"
)

// Mailer delivers a submission.
type Mailer interface {
	Send(ctx context.Context, s Submission) error
}

var errNoStartTLS = errors.New("smtp server does not offer STARTTLS")

// SMTPMailer sends each submission as one email to the configured mailbox.
type SMTPMailer struct {
	cfg SMTPConfig
	now func() time.Time
}

// NewSMTPMailer returns a mailer for cfg.
func NewSMTPMailer(cfg SMTPConfig, now func() time.Time) *SMTPMailer {
	return &SMTPMailer{cfg: cfg, now: now}
}

// Send delivers s within the configured timeout.
func (m *SMTPMailer) Send(ctx context.Context, s Submission) error {
	msg, err := m.compose(s)
	if err != nil {
		return err
	}
	ctx, cancel := context.WithTimeout(ctx, m.cfg.Timeout)
	defer cancel()

	conn, err := m.dial(ctx)
	if err != nil {
		return fmt.Errorf("connect: %w", err)
	}
	// The deadline also bounds every SMTP exchange after the connect.
	if deadline, ok := ctx.Deadline(); ok {
		if err := conn.SetDeadline(deadline); err != nil {
			conn.Close()
			return err
		}
	}
	c, err := smtp.NewClient(conn, m.cfg.Host)
	if err != nil {
		conn.Close()
		return fmt.Errorf("greeting: %w", err)
	}
	defer c.Close()

	if err := c.Hello(m.domain()); err != nil {
		return fmt.Errorf("ehlo: %w", err)
	}
	if !m.cfg.ImplicitTLS {
		if ok, _ := c.Extension("STARTTLS"); !ok {
			return errNoStartTLS
		}
		if err := c.StartTLS(m.tlsConfig()); err != nil {
			return fmt.Errorf("starttls: %w", err)
		}
	}
	if err := c.Auth(smtp.PlainAuth("", m.cfg.Username, m.cfg.Password, m.cfg.Host)); err != nil {
		return fmt.Errorf("auth: %w", err)
	}
	if err := c.Mail(m.cfg.From.Address); err != nil {
		return fmt.Errorf("mail from: %w", err)
	}
	if err := c.Rcpt(m.cfg.To.Address); err != nil {
		return fmt.Errorf("rcpt to: %w", err)
	}
	w, err := c.Data()
	if err != nil {
		return fmt.Errorf("data: %w", err)
	}
	if _, err := w.Write(msg); err != nil {
		return fmt.Errorf("data: %w", err)
	}
	if err := w.Close(); err != nil {
		return fmt.Errorf("data: %w", err)
	}
	return c.Quit()
}

func (m *SMTPMailer) dial(ctx context.Context) (net.Conn, error) {
	addr := net.JoinHostPort(m.cfg.Host, strconv.Itoa(m.cfg.Port))
	if m.cfg.ImplicitTLS {
		d := &tls.Dialer{Config: m.tlsConfig()}
		return d.DialContext(ctx, "tcp", addr)
	}
	var d net.Dialer
	return d.DialContext(ctx, "tcp", addr)
}

func (m *SMTPMailer) tlsConfig() *tls.Config {
	cfg := &tls.Config{}
	if m.cfg.TLS != nil {
		cfg = m.cfg.TLS.Clone()
	}
	cfg.ServerName = m.cfg.Host
	cfg.MinVersion = tls.VersionTLS12
	return cfg
}

// domain is the sender's mail domain, used in EHLO and the Message-ID.
func (m *SMTPMailer) domain() string {
	_, domain, _ := strings.Cut(m.cfg.From.Address, "@")
	return domain
}

// compose builds the message. The visitor is the Reply-To, never the From:
// the mail is sent from the site's own mailbox, so it passes SPF and DKIM.
func (m *SMTPMailer) compose(s Submission) ([]byte, error) {
	id := make([]byte, 16)
	if _, err := rand.Read(id); err != nil {
		return nil, err
	}
	visitor := &mail.Address{Name: s.Name, Address: s.Email}

	var b bytes.Buffer
	header := func(name, value string) { fmt.Fprintf(&b, "%s: %s\r\n", name, value) }
	header("From", m.cfg.From.String())
	header("To", m.cfg.To.String())
	header("Reply-To", visitor.String())
	header("Subject", mime.QEncoding.Encode("utf-8", "klarlabs.de contact form: "+s.Name))
	header("Date", m.now().Format(time.RFC1123Z))
	header("Message-ID", fmt.Sprintf("<%s@%s>", hex.EncodeToString(id), m.domain()))
	header("MIME-Version", "1.0")
	header("Content-Type", "text/plain; charset=utf-8")
	header("Content-Transfer-Encoding", "quoted-printable")
	b.WriteString("\r\n")

	body := quotedprintable.NewWriter(&b)
	text := fmt.Sprintf("Name: %s\nEmail: %s\n\n%s\n", s.Name, s.Email, s.Message)
	if _, err := body.Write([]byte(text)); err != nil {
		return nil, err
	}
	if err := body.Close(); err != nil {
		return nil, err
	}
	return b.Bytes(), nil
}
