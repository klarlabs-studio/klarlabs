package main

import (
	"bytes"
	"context"
	"errors"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
	"time"
)

type fakeMailer struct {
	sent []Submission
	err  error
}

func (m *fakeMailer) Send(_ context.Context, s Submission) error {
	if m.err != nil {
		return m.err
	}
	m.sent = append(m.sent, s)
	return nil
}

const origin = "https://klarlabs.de"

var validForm = url.Values{
	"name":    {"Ada Lovelace"},
	"email":   {"ada@example.org"},
	"message": {"I would like to talk about Vorhut."},
	"website": {""},
}

type setup struct {
	mux    *http.ServeMux
	mailer *fakeMailer
	logs   *bytes.Buffer
}

func newSetup() setup {
	mailer := &fakeMailer{}
	logs := &bytes.Buffer{}
	limiter := NewLimiter(time.Hour, 5, 30, newClock().now)
	h := NewContactHandler(origin, limiter, mailer, slog.New(slog.NewJSONHandler(logs, nil)))
	return setup{mux: newMux(h), mailer: mailer, logs: logs}
}

func post(body string, headers map[string]string) *http.Request {
	r := httptest.NewRequest(http.MethodPost, "/contact/send", strings.NewReader(body))
	r.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	r.Header.Set("Origin", origin)
	r.Header.Set(clientHeader, "203.0.113.77")
	for k, v := range headers {
		if v == "" {
			r.Header.Del(k)
		} else {
			r.Header.Set(k, v)
		}
	}
	return r
}

func with(field, value string) string {
	f := url.Values{}
	for k, v := range validForm {
		f[k] = v
	}
	f.Set(field, value)
	return f.Encode()
}

func TestContactHandler(t *testing.T) {
	tests := []struct {
		desc     string
		body     string
		headers  map[string]string
		status   int
		location string
		sends    int
	}{
		{"valid submission is sent", validForm.Encode(), nil, 303, "/contact/sent/", 1},
		{"content type with charset", validForm.Encode(), map[string]string{"Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"}, 303, "/contact/sent/", 1},
		{"referer instead of origin", validForm.Encode(), map[string]string{"Origin": "", "Referer": origin + "/contact/"}, 303, "/contact/sent/", 1},
		{"honeypot looks sent, sends nothing", with("website", "https://spam.example"), nil, 303, "/contact/sent/", 0},
		{"invalid email", with("email", "not-an-address"), nil, 303, "/contact/invalid/", 0},
		{"header injection in name", with("name", "Ada\r\nBcc: eve@example.org"), nil, 303, "/contact/invalid/", 0},
		{"message too short", with("message", "Hi"), nil, 303, "/contact/invalid/", 0},
		{"body over 16 KB", with("padding", strings.Repeat("a", maxBody)), nil, 303, "/contact/invalid/", 0},
		{"multipart body", validForm.Encode(), map[string]string{"Content-Type": "multipart/form-data; boundary=x"}, 303, "/contact/invalid/", 0},
		{"fields in the query only", "", nil, 303, "/contact/invalid/", 0},
		{"another origin", validForm.Encode(), map[string]string{"Origin": "https://evil.example"}, 403, "", 0},
		{"www origin", validForm.Encode(), map[string]string{"Origin": "https://www.klarlabs.de"}, 403, "", 0},
		{"null origin", validForm.Encode(), map[string]string{"Origin": "null"}, 403, "", 0},
		{"no origin and a foreign referer", validForm.Encode(), map[string]string{"Origin": "", "Referer": "https://klarlabs.de.evil.example/"}, 403, "", 0},
		{"no origin and no referer", validForm.Encode(), map[string]string{"Origin": ""}, 403, "", 0},
	}
	for _, tt := range tests {
		t.Run(tt.desc, func(t *testing.T) {
			s := newSetup()
			r := post(tt.body, tt.headers)
			if tt.desc == "fields in the query only" {
				r.URL.RawQuery = validForm.Encode()
			}
			w := httptest.NewRecorder()
			s.mux.ServeHTTP(w, r)
			if w.Code != tt.status {
				t.Fatalf("status %d, want %d", w.Code, tt.status)
			}
			if got := w.Header().Get("Location"); got != tt.location {
				t.Errorf("Location %q, want %q", got, tt.location)
			}
			if len(s.mailer.sent) != tt.sends {
				t.Errorf("sent %d messages, want %d", len(s.mailer.sent), tt.sends)
			}
		})
	}
}

func TestContactHandlerSendsTheSubmission(t *testing.T) {
	s := newSetup()
	s.mux.ServeHTTP(httptest.NewRecorder(), post(validForm.Encode(), nil))
	want := Submission{"Ada Lovelace", "ada@example.org", "I would like to talk about Vorhut."}
	if len(s.mailer.sent) != 1 || s.mailer.sent[0] != want {
		t.Fatalf("sent %+v, want %+v", s.mailer.sent, want)
	}
}

func TestContactHandlerRateLimit(t *testing.T) {
	s := newSetup()
	for i := range 5 {
		w := httptest.NewRecorder()
		s.mux.ServeHTTP(w, post(validForm.Encode(), nil))
		if loc := w.Header().Get("Location"); loc != "/contact/sent/" {
			t.Fatalf("message %d: %s", i+1, loc)
		}
	}
	w := httptest.NewRecorder()
	s.mux.ServeHTTP(w, post(validForm.Encode(), nil))
	if loc := w.Header().Get("Location"); loc != "/contact/limited/" {
		t.Fatalf("6th message from one address: %s, want /contact/limited/", loc)
	}
	w = httptest.NewRecorder()
	s.mux.ServeHTTP(w, post(validForm.Encode(), map[string]string{clientHeader: "198.51.100.23"}))
	if loc := w.Header().Get("Location"); loc != "/contact/sent/" {
		t.Fatalf("another address is limited too: %s", loc)
	}
	if len(s.mailer.sent) != 6 {
		t.Fatalf("sent %d, want 6", len(s.mailer.sent))
	}
}

func TestContactHandlerDeliveryFailure(t *testing.T) {
	s := newSetup()
	s.mailer.err = errors.New("auth: 535 authentication failed")
	w := httptest.NewRecorder()
	s.mux.ServeHTTP(w, post(validForm.Encode(), nil))
	if loc := w.Header().Get("Location"); loc != "/contact/failed/" {
		t.Fatalf("Location %q, want /contact/failed/", loc)
	}
	if !strings.Contains(s.logs.String(), "535 authentication failed") {
		t.Error("the delivery error is not logged")
	}
}

func TestContactHandlerLogsOnlyTheOutcome(t *testing.T) {
	s := newSetup()
	s.mailer.err = errors.New("data: 554 rejected")
	s.mux.ServeHTTP(httptest.NewRecorder(), post(validForm.Encode(), nil))
	s.mailer.err = nil
	s.mux.ServeHTTP(httptest.NewRecorder(), post(validForm.Encode(), nil))
	s.mux.ServeHTTP(httptest.NewRecorder(), post(with("email", "nope"), nil))
	logs := s.logs.String()
	for _, outcome := range []string{`"outcome":"failed"`, `"outcome":"sent"`, `"outcome":"invalid"`} {
		if !strings.Contains(logs, outcome) {
			t.Errorf("log has no %s", outcome)
		}
	}
	for _, private := range []string{"Ada", "ada@example.org", "Vorhut", "203.0.113", "nope"} {
		if strings.Contains(logs, private) {
			t.Errorf("log contains %q:\n%s", private, logs)
		}
	}
}

func TestMuxRoutes(t *testing.T) {
	s := newSetup()
	tests := []struct {
		method, path string
		status       int
	}{
		{http.MethodGet, "/contact/send", http.StatusMethodNotAllowed},
		{http.MethodPut, "/contact/send", http.StatusMethodNotAllowed},
		{http.MethodGet, "/healthz", http.StatusOK},
		{http.MethodGet, "/", http.StatusNotFound},
	}
	for _, tt := range tests {
		w := httptest.NewRecorder()
		s.mux.ServeHTTP(w, httptest.NewRequest(tt.method, tt.path, nil))
		if w.Code != tt.status {
			t.Errorf("%s %s: %d, want %d", tt.method, tt.path, w.Code, tt.status)
		}
	}
}

func TestClientAddr(t *testing.T) {
	r := httptest.NewRequest(http.MethodPost, "/contact/send", nil)
	r.RemoteAddr = "127.0.0.1:41234"
	if got := clientAddr(r); got != "127.0.0.1" {
		t.Errorf("without the header: %q", got)
	}
	r.Header.Set(clientHeader, "2001:db8::1")
	if got := clientAddr(r); got != "2001:db8::1" {
		t.Errorf("with the header: %q", got)
	}
}
