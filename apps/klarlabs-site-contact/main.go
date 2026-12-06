// Command klarlabs-site-contact delivers the klarlabs.de contact form by email.
//
// It runs next to the site's nginx in the same pod and listens on the loopback
// interface only; nginx forwards POST /contact/send to it. Submissions are
// mailed through the configured SMTP mailbox and never stored. Logs record
// only the outcome of each submission.
package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

const (
	rateWindow    = time.Hour
	ratePerClient = 5
	rateTotal     = 30
	shutdownGrace = 15 * time.Second
)

func main() {
	os.Exit(run(os.Args[1:], os.Getenv, os.Stdout, os.Stderr))
}

func run(args []string, getenv func(string) string, stdout, stderr io.Writer) int {
	flags := flag.NewFlagSet("klarlabs-site-contact", flag.ContinueOnError)
	flags.SetOutput(stderr)
	healthcheck := flags.Bool("healthcheck", false, "check that a running instance answers on LISTEN_ADDR, for the container probes")
	if err := flags.Parse(args); err != nil {
		return 2
	}
	if *healthcheck {
		return checkHealth(valueOr(getenv("LISTEN_ADDR"), defaultListenAddr), stderr)
	}

	log := slog.New(slog.NewJSONHandler(stdout, nil))
	cfg, err := LoadConfig(getenv)
	if err != nil {
		log.Error("configuration is incomplete", "error", err.Error())
		return 1
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()
	if err := serve(ctx, cfg, log); err != nil {
		log.Error("server stopped", "error", err.Error())
		return 1
	}
	return 0
}

// newMux routes the form endpoint and the health check.
func newMux(contact http.Handler) *http.ServeMux {
	mux := http.NewServeMux()
	mux.Handle("POST /contact/send", contact)
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		_, _ = io.WriteString(w, "ok\n")
	})
	return mux
}

func serve(ctx context.Context, cfg Config, log *slog.Logger) error {
	limiter := NewLimiter(rateWindow, ratePerClient, rateTotal, time.Now)
	mailer := NewSMTPMailer(cfg.SMTP, time.Now)
	server := &http.Server{
		Addr:              cfg.ListenAddr,
		Handler:           newMux(NewContactHandler(cfg.SiteOrigin, limiter, mailer, log)),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      cfg.SMTP.Timeout + 10*time.Second,
		IdleTimeout:       60 * time.Second,
		MaxHeaderBytes:    16 << 10,
	}

	errs := make(chan error, 1)
	go func() { errs <- server.ListenAndServe() }()
	log.Info("listening", "addr", cfg.ListenAddr)

	select {
	case err := <-errs:
		return err
	case <-ctx.Done():
	}
	// Let a delivery in progress finish before the pod goes away.
	shutdownCtx, cancel := context.WithTimeout(context.Background(), shutdownGrace)
	defer cancel()
	if err := server.Shutdown(shutdownCtx); err != nil {
		return err
	}
	if err := <-errs; !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	log.Info("stopped")
	return nil
}

func checkHealth(addr string, stderr io.Writer) int {
	client := &http.Client{Timeout: 2 * time.Second}
	resp, err := client.Get("http://" + addr + "/healthz")
	if err != nil {
		fmt.Fprintln(stderr, "unhealthy:", err)
		return 1
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		fmt.Fprintln(stderr, "unhealthy: status", resp.StatusCode)
		return 1
	}
	return 0
}
