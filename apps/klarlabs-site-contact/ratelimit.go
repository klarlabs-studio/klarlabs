package main

import (
	"sync"
	"time"
)

// Limiter allows a bounded number of messages per client and in total within
// a sliding window. It keeps only the messages it allowed, so it never holds
// more than total entries, and it forgets a client address once the window
// has passed. Nothing is written to disk or logged.
type Limiter struct {
	mu        sync.Mutex
	now       func() time.Time
	window    time.Duration
	perClient int
	total     int
	allowed   []allowance // oldest first
}

type allowance struct {
	client string
	at     time.Time
}

// NewLimiter returns a limiter for perClient messages per client and total
// messages overall per window.
func NewLimiter(window time.Duration, perClient, total int, now func() time.Time) *Limiter {
	return &Limiter{now: now, window: window, perClient: perClient, total: total}
}

// Allow records a message for client and reports whether it may be sent.
func (l *Limiter) Allow(client string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()

	now := l.now()
	l.forgetBefore(now.Add(-l.window))
	if len(l.allowed) >= l.total {
		return false
	}
	count := 0
	for _, a := range l.allowed {
		if a.client == client {
			count++
		}
	}
	if count >= l.perClient {
		return false
	}
	l.allowed = append(l.allowed, allowance{client: client, at: now})
	return true
}

// forgetBefore drops every allowance older than cutoff.
func (l *Limiter) forgetBefore(cutoff time.Time) {
	keep := 0
	for keep < len(l.allowed) && !l.allowed[keep].at.After(cutoff) {
		keep++
	}
	l.allowed = append(l.allowed[:0], l.allowed[keep:]...)
}
