#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
# Match the shared JS CI gate's pinned version at adoption. Update this pin
# explicitly with the upstream reusable workflow; never silently use a stale
# scanner or a permissive severity-only substitute.
version=$(nox version)
case "$version" in 'nox 1.75.2 ('*) ;; *) printf 'Expected nox 1.75.2, got %s\n' "$version" >&2; exit 1;; esac
out=$(mktemp -d "${TMPDIR:-/tmp}/klarlabs-nox.XXXXXX")
trap 'rm -rf -- "$out"' EXIT
# 0 is clean and 1 means findings: ci-gate decides about those, as the shared
# strict job does. Anything else is a scan that did not finish.
code=0
nox scan . -format json,sarif -output "$out" || code=$?
if (( code > 1 )); then printf 'nox scan failed with exit %s\n' "$code" >&2; exit 1; fi
# A baseline hides findings, so it counts only as it is committed. A file left
# behind in the working tree must not decide what the gate reports.
baseline=.nox/baseline.json
if git cat-file -e "HEAD:$baseline" 2>/dev/null; then
  # Compared by its content: git looks at a link itself, not at what it leads to.
  if ! git cat-file blob "HEAD:$baseline" | cmp -s - "$baseline"; then
    echo "$baseline differs from the committed one" >&2
    exit 1
  fi
elif [ -e "$baseline" ] || [ -L "$baseline" ]; then
  echo "$baseline is not committed; commit it or remove it" >&2
  exit 1
fi
nox ci-gate --input "$out/findings.json" --baseline "$baseline" --strict
