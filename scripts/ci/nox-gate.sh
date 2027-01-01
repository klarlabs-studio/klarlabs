#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
# Match the shared JS CI gate's pinned version at adoption. Update this pin
# explicitly with the upstream reusable workflow; never silently use a stale
# scanner or a permissive severity-only substitute.
version=$(nox version)
case "$version" in 'nox 1.77.0 ('*) ;; *) printf 'Expected nox 1.77.0, got %s\n' "$version" >&2; exit 1;; esac
out=$(mktemp -d "${TMPDIR:-/tmp}/klarlabs-nox.XXXXXX")
trap 'rm -rf -- "$out"' EXIT
# The commit is scanned, not the working tree. nox finds a baseline by itself,
# and a baseline, an ignore file or a setting left behind there hides findings.
tree="$out/tree"
mkdir "$tree"
# Not git archive, which leaves out what .gitattributes marks as export-ignore.
GIT_INDEX_FILE="$out/index" git read-tree HEAD
GIT_INDEX_FILE="$out/index" git checkout-index --all --prefix="$tree/"
baseline="$tree/.nox/baseline.json"
if [ -L "$tree/.nox" ] || [ -L "$baseline" ]; then
  echo ".nox/baseline.json has to be an ordinary file" >&2
  exit 1
fi
# 0 is clean and 1 means findings: ci-gate decides about those, as the shared
# strict job does. Anything else is a scan that did not finish.
code=0
(cd "$tree" && nox scan . -format json,sarif -output "$out") || code=$?
if (( code > 1 )); then printf 'nox scan failed with exit %s\n' "$code" >&2; exit 1; fi
nox ci-gate --input "$out/findings.json" --baseline "$baseline" --strict
