package main

import (
	"strings"
	"testing"
)

func env(overrides map[string]string) func(string) string {
	base := map[string]string{
		"SMTP_HOST":     "mail.example.org",
		"SMTP_PORT":     "465",
		"SMTP_USERNAME": "contact@example.org",
		"SMTP_PASSWORD": "s3cret-value",
		"MAIL_FROM":     "klarlabs.de <contact@example.org>",
		"MAIL_TO":       "owner@example.org",
	}
	for k, v := range overrides {
		base[k] = v
	}
	return func(k string) string { return base[k] }
}

func TestLoadConfig(t *testing.T) {
	cfg, err := LoadConfig(env(nil))
	if err != nil {
		t.Fatal(err)
	}
	if cfg.ListenAddr != "127.0.0.1:8081" {
		t.Errorf("ListenAddr = %q, want the loopback default", cfg.ListenAddr)
	}
	if cfg.SiteOrigin != "https://klarlabs.de" {
		t.Errorf("SiteOrigin = %q", cfg.SiteOrigin)
	}
	if cfg.SMTP.Port != 465 || cfg.SMTP.Host != "mail.example.org" || cfg.SMTP.Timeout != smtpTimeout {
		t.Errorf("SMTP = %+v", cfg.SMTP)
	}
	if cfg.SMTP.From.Address != "contact@example.org" || cfg.SMTP.From.Name != "klarlabs.de" || cfg.SMTP.To.Address != "owner@example.org" {
		t.Errorf("From %v, To %v", cfg.SMTP.From, cfg.SMTP.To)
	}
}

func TestLoadConfigRejects(t *testing.T) {
	tests := []struct {
		desc      string
		overrides map[string]string
		wantErr   []string
	}{
		{"missing host", map[string]string{"SMTP_HOST": ""}, []string{"SMTP_HOST is not set"}},
		{"missing password", map[string]string{"SMTP_PASSWORD": ""}, []string{"SMTP_PASSWORD is not set"}},
		{"everything missing", map[string]string{"SMTP_HOST": "", "SMTP_PORT": "", "SMTP_USERNAME": "", "SMTP_PASSWORD": "", "MAIL_FROM": "", "MAIL_TO": ""}, requiredEnv},
		{"port not a number", map[string]string{"SMTP_PORT": "smtps"}, []string{"SMTP_PORT"}},
		{"port out of range", map[string]string{"SMTP_PORT": "70000"}, []string{"SMTP_PORT"}},
		{"from not an address", map[string]string{"MAIL_FROM": "klarlabs"}, []string{"MAIL_FROM"}},
		{"to not an address", map[string]string{"MAIL_TO": "owner"}, []string{"MAIL_TO"}},
		{"plain http origin", map[string]string{"SITE_ORIGIN": "http://klarlabs.de"}, []string{"SITE_ORIGIN"}},
		{"origin with a path", map[string]string{"SITE_ORIGIN": "https://klarlabs.de/contact"}, []string{"SITE_ORIGIN"}},
	}
	for _, tt := range tests {
		t.Run(tt.desc, func(t *testing.T) {
			_, err := LoadConfig(env(tt.overrides))
			if err == nil {
				t.Fatal("accepted")
			}
			for _, want := range tt.wantErr {
				if !strings.Contains(err.Error(), want) {
					t.Errorf("error %q does not name %s", err, want)
				}
			}
			if strings.Contains(err.Error(), "s3cret-value") {
				t.Error("error reveals the password")
			}
		})
	}
}

func TestRunRefusesToStartWithoutConfig(t *testing.T) {
	var out strings.Builder
	code := run(nil, func(string) string { return "" }, &out, &out)
	if code == 0 {
		t.Fatal("started without SMTP configuration")
	}
	if !strings.Contains(out.String(), "SMTP_PASSWORD is not set") {
		t.Errorf("log does not name the missing variable: %s", out.String())
	}
}
