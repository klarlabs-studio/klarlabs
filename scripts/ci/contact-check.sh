#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)/apps/klarlabs-site-contact"
# Same source checks as the Integration contact job; Docker smoke is separate.
format=$(gofmt -l .)
if [[ -n "$format" ]]; then printf '%s\n' "$format"; exit 1; fi
go vet ./...
go test -race -count=1 ./...
