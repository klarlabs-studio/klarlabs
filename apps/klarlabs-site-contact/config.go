package main

import (
	"crypto/tls"
	"errors"
	"fmt"
	"net/mail"
	"net/url"
	"strconv"
	"time"
)

// Config is everything the service needs, read once at startup.
type Config struct {
	// ListenAddr stays on the loopback interface: only nginx, in the same pod,
	// may reach the service, which is why it can trust X-Client-Addr.
	ListenAddr string
	// SiteOrigin is the only origin a submission may come from.
	SiteOrigin string
	SMTP       SMTPConfig
}

// SMTPConfig describes the mailbox the service sends through.
type SMTPConfig struct {
	Host     string
	Port     int
	Username string
	Password string
	// ImplicitTLS speaks TLS from the first byte (port 465, RFC 8314).
	// Otherwise the server must offer STARTTLS: credentials never go out in
	// plain text.
	ImplicitTLS bool
	From        *mail.Address
	To          *mail.Address
	// Timeout bounds one whole delivery: connect, TLS, auth and data.
	Timeout time.Duration
	// TLS overrides the TLS settings; nil means the system roots and Host
	// as the server name. Tests set it to trust their own server.
	TLS *tls.Config
}

const (
	defaultListenAddr = "127.0.0.1:8081"
	defaultSiteOrigin = "https://klarlabs.de"
	smtpTimeout       = 10 * time.Second
	implicitTLSPort   = 465
)

// requiredEnv are read from the klarlabs-site-contact-smtp Secret.
var requiredEnv = []string{"SMTP_HOST", "SMTP_PORT", "SMTP_USERNAME", "SMTP_PASSWORD", "MAIL_FROM", "MAIL_TO"}

// LoadConfig reads the configuration from the environment. It names every
// missing or malformed variable, never a value.
func LoadConfig(getenv func(string) string) (Config, error) {
	var errs []error
	for _, key := range requiredEnv {
		if getenv(key) == "" {
			errs = append(errs, fmt.Errorf("%s is not set", key))
		}
	}
	if len(errs) > 0 {
		return Config{}, errors.Join(errs...)
	}

	port, err := strconv.Atoi(getenv("SMTP_PORT"))
	if err != nil || port < 1 || port > 65535 {
		errs = append(errs, errors.New("SMTP_PORT is not a port number"))
	}
	from, err := parseMailbox(getenv("MAIL_FROM"))
	if err != nil {
		errs = append(errs, fmt.Errorf("MAIL_FROM: %w", err))
	}
	to, err := parseMailbox(getenv("MAIL_TO"))
	if err != nil {
		errs = append(errs, fmt.Errorf("MAIL_TO: %w", err))
	}
	origin := valueOr(getenv("SITE_ORIGIN"), defaultSiteOrigin)
	if u, err := url.Parse(origin); err != nil || u.Scheme != "https" || u.Host == "" || u.Path != "" {
		errs = append(errs, errors.New("SITE_ORIGIN must be an https origin without a path"))
	}
	if len(errs) > 0 {
		return Config{}, errors.Join(errs...)
	}

	return Config{
		ListenAddr: valueOr(getenv("LISTEN_ADDR"), defaultListenAddr),
		SiteOrigin: origin,
		SMTP: SMTPConfig{
			Host:        getenv("SMTP_HOST"),
			Port:        port,
			Username:    getenv("SMTP_USERNAME"),
			Password:    getenv("SMTP_PASSWORD"),
			ImplicitTLS: port == implicitTLSPort,
			From:        from,
			To:          to,
			Timeout:     smtpTimeout,
		},
	}, nil
}

func parseMailbox(value string) (*mail.Address, error) {
	addr, err := mail.ParseAddress(value)
	if err != nil {
		return nil, errors.New("not an email address")
	}
	return addr, nil
}

func valueOr(value, fallback string) string {
	if value == "" {
		return fallback
	}
	return value
}
