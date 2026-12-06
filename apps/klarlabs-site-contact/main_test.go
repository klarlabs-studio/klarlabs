package main

import (
	"context"
	"io"
	"log/slog"
	"net"
	"strings"
	"testing"
	"time"
)

func freeAddr(t *testing.T) string {
	t.Helper()
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	defer ln.Close()
	return ln.Addr().String()
}

func TestServeHealthcheckAndShutdown(t *testing.T) {
	cfg, err := LoadConfig(env(map[string]string{"LISTEN_ADDR": freeAddr(t)}))
	if err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan error, 1)
	go func() { done <- serve(ctx, cfg, slog.New(slog.NewJSONHandler(io.Discard, nil))) }()

	getenv := func(k string) string {
		if k == "LISTEN_ADDR" {
			return cfg.ListenAddr
		}
		return ""
	}
	healthy := false
	for range 50 {
		if run([]string{"-healthcheck"}, getenv, io.Discard, io.Discard) == 0 {
			healthy = true
			break
		}
		time.Sleep(20 * time.Millisecond)
	}
	if !healthy {
		t.Fatal("the health check never passed")
	}

	cancel()
	select {
	case err := <-done:
		if err != nil {
			t.Fatalf("shutdown: %v", err)
		}
	case <-time.After(5 * time.Second):
		t.Fatal("did not shut down")
	}
	var stderr strings.Builder
	if run([]string{"-healthcheck"}, getenv, io.Discard, &stderr) == 0 {
		t.Fatal("healthy after shutdown")
	}
}

func TestRunRejectsUnknownFlags(t *testing.T) {
	if run([]string{"-nope"}, func(string) string { return "" }, io.Discard, io.Discard) != 2 {
		t.Fatal("accepted an unknown flag")
	}
}
