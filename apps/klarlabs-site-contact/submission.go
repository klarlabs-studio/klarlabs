package main

import (
	"errors"
	"net/mail"
	"net/url"
	"strings"
	"unicode"
	"unicode/utf8"
)

// Submission is one validated message from the contact form.
type Submission struct {
	Name    string
	Email   string
	Message string
}

// Field limits, in characters. The form's maxlength attributes match them.
const (
	maxName       = 100
	maxEmail      = 254
	minMessage    = 10
	maxMessage    = 5000
	honeypotField = "website"
)

var errInvalid = errors.New("invalid submission")

// IsHoneypot reports whether the hidden field, which people never see, was filled in.
func IsHoneypot(form url.Values) bool {
	return strings.TrimSpace(form.Get(honeypotField)) != ""
}

// ParseSubmission validates the form fields. Name and email end up in mail
// headers, so they may contain no line breaks or other control characters;
// the message is the body and may contain line breaks.
func ParseSubmission(form url.Values) (Submission, error) {
	s := Submission{
		Name:    strings.TrimSpace(form.Get("name")),
		Email:   strings.TrimSpace(form.Get("email")),
		Message: strings.TrimSpace(form.Get("message")),
	}
	for _, v := range []string{s.Name, s.Email, s.Message} {
		if !utf8.ValidString(v) {
			return Submission{}, errInvalid
		}
	}
	if !between(s.Name, 1, maxName) || hasControl(s.Name, false) {
		return Submission{}, errInvalid
	}
	if !between(s.Email, 3, maxEmail) || hasControl(s.Email, false) {
		return Submission{}, errInvalid
	}
	// Only a bare address: no display name, no comments, no second address.
	if addr, err := mail.ParseAddress(s.Email); err != nil || addr.Address != s.Email || addr.Name != "" {
		return Submission{}, errInvalid
	}
	if !between(s.Message, minMessage, maxMessage) || hasControl(s.Message, true) {
		return Submission{}, errInvalid
	}
	// Browsers send CRLF; the mail body is written with its own line endings.
	s.Message = strings.ReplaceAll(strings.ReplaceAll(s.Message, "\r\n", "\n"), "\r", "\n")
	return s, nil
}

func between(s string, lo, hi int) bool {
	n := utf8.RuneCountInString(s)
	return n >= lo && n <= hi
}

// hasControl reports control characters; tabs and line breaks pass only when allowed.
func hasControl(s string, lineBreaksAllowed bool) bool {
	for _, r := range s {
		if lineBreaksAllowed && (r == '\n' || r == '\r' || r == '\t') {
			continue
		}
		if unicode.IsControl(r) || r == ' ' || r == ' ' {
			return true
		}
	}
	return false
}
