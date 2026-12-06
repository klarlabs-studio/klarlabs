package main

import (
	"net/url"
	"strings"
	"testing"
)

func form(name, email, message string) url.Values {
	return url.Values{"name": {name}, "email": {email}, "message": {message}}
}

func TestParseSubmission(t *testing.T) {
	const message = "Hello, I would like to talk about Vorhut."
	tests := []struct {
		desc  string
		form  url.Values
		want  Submission
		valid bool
	}{
		{"valid", form("Ada Lovelace", "ada@example.org", message), Submission{"Ada Lovelace", "ada@example.org", message}, true},
		{"trims surrounding space", form("  Ada ", " ada@example.org ", "  "+message+"\n"), Submission{"Ada", "ada@example.org", message}, true},
		{"non-ASCII name", form("Jürgen Groß", "j@example.org", message), Submission{"Jürgen Groß", "j@example.org", message}, true},
		{"message keeps line breaks, as LF", form("Ada", "ada@example.org", "Line one\r\nLine two\rthree"), Submission{"Ada", "ada@example.org", "Line one\nLine two\nthree"}, true},
		{"name at limit", form(strings.Repeat("é", maxName), "ada@example.org", message), Submission{strings.Repeat("é", maxName), "ada@example.org", message}, true},
		{"message at limit", form("Ada", "ada@example.org", strings.Repeat("a", maxMessage)), Submission{"Ada", "ada@example.org", strings.Repeat("a", maxMessage)}, true},

		{"missing name", form("", "ada@example.org", message), Submission{}, false},
		{"blank name", form("   ", "ada@example.org", message), Submission{}, false},
		{"name too long", form(strings.Repeat("a", maxName+1), "ada@example.org", message), Submission{}, false},
		{"missing email", form("Ada", "", message), Submission{}, false},
		{"email without domain", form("Ada", "ada", message), Submission{}, false},
		{"email with display name", form("Ada", "Ada <ada@example.org>", message), Submission{}, false},
		{"two addresses", form("Ada", "ada@example.org, eve@example.org", message), Submission{}, false},
		{"email too long", form("Ada", strings.Repeat("a", 250)+"@example.org", message), Submission{}, false},
		{"message too short", form("Ada", "ada@example.org", "Hi there"), Submission{}, false},
		{"message too long", form("Ada", "ada@example.org", strings.Repeat("a", maxMessage+1)), Submission{}, false},
		{"missing message", form("Ada", "ada@example.org", ""), Submission{}, false},
		{"invalid UTF-8", form("Ada\xff", "ada@example.org", message), Submission{}, false},
		{"control character in message", form("Ada", "ada@example.org", message+"\x00"), Submission{}, false},

		// Header injection: name and email go into mail headers.
		{"CRLF in name", form("Ada\r\nBcc: eve@example.org", "ada@example.org", message), Submission{}, false},
		{"LF in name", form("Ada\nBcc: eve@example.org", "ada@example.org", message), Submission{}, false},
		{"CR in name", form("Ada\rBcc: eve@example.org", "ada@example.org", message), Submission{}, false},
		{"line separator in name", form("Ada Bcc: eve@example.org", "ada@example.org", message), Submission{}, false},
		{"CRLF in email", form("Ada", "ada@example.org\r\nBcc: eve@example.org", message), Submission{}, false},
		{"tab in name", form("Ada\tLovelace", "ada@example.org", message), Submission{}, false},
	}
	for _, tt := range tests {
		t.Run(tt.desc, func(t *testing.T) {
			got, err := ParseSubmission(tt.form)
			if tt.valid != (err == nil) {
				t.Fatalf("valid = %v, want %v (err %v)", err == nil, tt.valid, err)
			}
			if got != tt.want {
				t.Errorf("got %+v, want %+v", got, tt.want)
			}
		})
	}
}

func TestIsHoneypot(t *testing.T) {
	tests := []struct {
		value string
		want  bool
	}{
		{"", false},
		{"   ", false},
		{"https://spam.example", true},
		{"x", true},
	}
	for _, tt := range tests {
		f := form("Ada", "ada@example.org", "Hello there, world")
		f.Set(honeypotField, tt.value)
		if got := IsHoneypot(f); got != tt.want {
			t.Errorf("IsHoneypot(%q) = %v, want %v", tt.value, got, tt.want)
		}
	}
	if IsHoneypot(form("Ada", "ada@example.org", "Hello there, world")) {
		t.Error("a form without the honeypot field is not a bot")
	}
}
