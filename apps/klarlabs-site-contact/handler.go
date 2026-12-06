package main

import (
	"log/slog"
	"mime"
	"net"
	"net/http"
	"strings"
)

// maxBody caps a submission. nginx enforces the same limit first.
const maxBody = 16 << 10

// clientHeader carries the visitor's address, set by nginx from the last
// X-Forwarded-For entry. It can be trusted only because the service listens
// on the loopback interface, where nginx is the only client.
const clientHeader = "X-Client-Addr"

// Outcome is what happened to one submission. It is the only thing logged.
type Outcome string

const (
	Sent      Outcome = "sent"
	Honeypot  Outcome = "honeypot"
	Invalid   Outcome = "invalid"
	Limited   Outcome = "limited"
	Failed    Outcome = "failed"
	Forbidden Outcome = "forbidden"
)

// resultPage is the static page a visitor is sent to after each outcome.
func (o Outcome) resultPage() string {
	switch o {
	case Sent, Honeypot:
		// A bot that filled in the honeypot must not learn that it was caught.
		return "/contact/sent/"
	case Limited:
		return "/contact/limited/"
	case Failed:
		return "/contact/failed/"
	default:
		return "/contact/invalid/"
	}
}

// ContactHandler accepts POST /contact/send and answers with a redirect to a
// result page (POST-redirect-GET), so the form works without JavaScript.
type ContactHandler struct {
	origin  string
	limiter *Limiter
	mailer  Mailer
	log     *slog.Logger
}

// NewContactHandler returns the handler for submissions from origin.
func NewContactHandler(origin string, limiter *Limiter, mailer Mailer, log *slog.Logger) *ContactHandler {
	return &ContactHandler{origin: origin, limiter: limiter, mailer: mailer, log: log}
}

func (h *ContactHandler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	outcome := h.handle(w, r)
	h.log.Info("contact form", "outcome", string(outcome))
	if outcome == Forbidden {
		http.Error(w, "Forbidden", http.StatusForbidden)
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	http.Redirect(w, r, outcome.resultPage(), http.StatusSeeOther)
}

func (h *ContactHandler) handle(w http.ResponseWriter, r *http.Request) Outcome {
	if !h.sameOrigin(r) {
		return Forbidden
	}
	if mediaType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type")); err != nil || mediaType != "application/x-www-form-urlencoded" {
		return Invalid
	}
	r.Body = http.MaxBytesReader(w, r.Body, maxBody)
	if err := r.ParseForm(); err != nil {
		return Invalid
	}
	if IsHoneypot(r.PostForm) {
		return Honeypot
	}
	submission, err := ParseSubmission(r.PostForm)
	if err != nil {
		return Invalid
	}
	if !h.limiter.Allow(clientAddr(r)) {
		return Limited
	}
	if err := h.mailer.Send(r.Context(), submission); err != nil {
		// The error names the SMTP step and the server's reply. Visitor data
		// goes only into the message body, which no error repeats.
		h.log.Error("contact form delivery failed", "error", err.Error())
		return Failed
	}
	return Sent
}

// sameOrigin accepts a request whose Origin is the site, or, when a browser
// sends no Origin, whose Referer is a page of the site.
func (h *ContactHandler) sameOrigin(r *http.Request) bool {
	if origin := r.Header.Get("Origin"); origin != "" {
		return origin == h.origin
	}
	return strings.HasPrefix(r.Header.Get("Referer"), h.origin+"/")
}

// clientAddr is the visitor's address for the rate limit only: it is held in
// memory for up to the limiter's window and never logged.
func clientAddr(r *http.Request) string {
	if addr := strings.TrimSpace(r.Header.Get(clientHeader)); addr != "" {
		return addr
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}
