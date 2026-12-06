package main

import (
	"fmt"
	"testing"
	"time"
)

type fakeClock struct{ t time.Time }

func (c *fakeClock) now() time.Time          { return c.t }
func (c *fakeClock) advance(d time.Duration) { c.t = c.t.Add(d) }

func newClock() *fakeClock { return &fakeClock{t: time.Date(2026, 12, 6, 12, 0, 0, 0, time.UTC)} }

func TestLimiterPerClient(t *testing.T) {
	clock := newClock()
	l := NewLimiter(time.Hour, 5, 30, clock.now)
	for i := range 5 {
		if !l.Allow("203.0.113.7") {
			t.Fatalf("message %d refused", i+1)
		}
	}
	if l.Allow("203.0.113.7") {
		t.Fatal("6th message within the hour allowed")
	}
	if !l.Allow("198.51.100.1") {
		t.Fatal("another client is limited by the first one")
	}
}

func TestLimiterTotal(t *testing.T) {
	clock := newClock()
	l := NewLimiter(time.Hour, 5, 30, clock.now)
	for i := range 30 {
		if !l.Allow(fmt.Sprintf("client-%d", i)) {
			t.Fatalf("message %d refused", i+1)
		}
	}
	if l.Allow("a-new-client") {
		t.Fatal("31st message within the hour allowed")
	}
	if got := len(l.allowed); got != 30 {
		t.Fatalf("holds %d entries, want at most 30", got)
	}
}

func TestLimiterSlidingWindow(t *testing.T) {
	clock := newClock()
	l := NewLimiter(time.Hour, 2, 30, clock.now)
	l.Allow("a")
	clock.advance(30 * time.Minute)
	l.Allow("a")
	if l.Allow("a") {
		t.Fatal("third message allowed within the window")
	}
	clock.advance(30*time.Minute + time.Second) // the first message leaves the window
	if !l.Allow("a") {
		t.Fatal("refused after the oldest message left the window")
	}
	if l.Allow("a") {
		t.Fatal("allowed a third message in the new window")
	}
}

func TestLimiterForgetsClients(t *testing.T) {
	clock := newClock()
	l := NewLimiter(time.Hour, 5, 30, clock.now)
	l.Allow("203.0.113.7")
	clock.advance(time.Hour + time.Second)
	l.Allow("198.51.100.1")
	for _, a := range l.allowed {
		if a.client == "203.0.113.7" {
			t.Fatal("still holds an address after the window")
		}
	}
}

func TestLimiterRefusalsAreNotCounted(t *testing.T) {
	clock := newClock()
	l := NewLimiter(time.Hour, 1, 30, clock.now)
	l.Allow("a")
	for range 100 {
		l.Allow("a")
	}
	if got := len(l.allowed); got != 1 {
		t.Fatalf("refused attempts were recorded: %d entries", got)
	}
}
