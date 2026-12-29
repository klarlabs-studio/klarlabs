#!/usr/bin/env bash
# Build both production artifact shapes locally. No tag names consumed by
# RollOps, no registry push, no credentials, no cluster access.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
if [[ ${KILN_ISOLATED:-0} == 1 ]]; then
  echo "Docker smoke requires a reviewed trusted release execution" >&2
  exit 1
fi
# Refuse to pretend a dirty source tree was built from exact HEAD. Archive
# only Git-tracked source; node_modules, local secrets and private working
# artifacts never enter the Docker contexts.
if ! git diff --quiet HEAD -- .dockerignore apps/klarlabs.de apps/klarlabs-site-contact packages/ui package.json pnpm-lock.yaml pnpm-workspace.yaml scripts/ci/svgo-compat.mjs scripts/ci/svgo-compat-golden.json ||
   [[ -n $(git ls-files --others --exclude-standard -- .dockerignore apps/klarlabs.de apps/klarlabs-site-contact packages/ui package.json pnpm-lock.yaml pnpm-workspace.yaml scripts/ci/svgo-compat.mjs scripts/ci/svgo-compat-golden.json) ]]; then
  echo "Exact-commit smoke requires a clean tracked build source" >&2
  exit 1
fi
run=$(mktemp -d "${TMPDIR:-/tmp}/klarlabs-site-smoke.XXXXXX")
id="$(basename "$run" | tr '[:upper:]' '[:lower:]')"
site="klarlabs-site-smoke:$id"
contact="klarlabs-contact-smoke:$id"
cleanup() {
  # Remove only the container and the two tags created by this invocation.
  docker rm -f "$id" >/dev/null 2>&1 || true
  docker image rm "$site" >/dev/null 2>&1 || true
  docker image rm "$contact" >/dev/null 2>&1 || true
  rm -rf -- "$run"
}
trap cleanup EXIT
# Match the Linux/amd64 cluster, not the arm64 developer Mac.
mkdir "$run/source"
git archive HEAD | tar -xf - -C "$run/source"
cd "$run/source"
docker buildx build --platform linux/amd64 --load -t "$site" -f apps/klarlabs.de/Dockerfile .
docker buildx build --platform linux/amd64 --load -t "$contact" -f apps/klarlabs-site-contact/Dockerfile apps/klarlabs-site-contact
for image in "$site" "$contact"; do
  # An explicit if: Bash 3.2 on macOS goes on after a bare [[ ]] that is false.
  platform=$(docker image inspect --format '{{.Os}}/{{.Architecture}}' "$image")
  if [[ $platform != linux/amd64 ]]; then echo "$image is $platform, not linux/amd64" >&2; exit 1; fi
done
# Only local, network-isolated containers. The site must contain generated
# writing and its nginx config; contact must fail closed without SMTP config.
# The base image brings a welcome page of its own at the same place, so the
# homepage has to be told apart from it by what it says.
docker run --rm --network none --entrypoint /bin/sh "$site" -ec '
  cd /usr/share/nginx/html
  test -f index.html && grep -q "Klarlabs" index.html || { echo "index.html is not the homepage of this site" >&2; exit 1; }
  if grep -qi "welcome to nginx" index.html; then echo "index.html is the page of the base image" >&2; exit 1; fi
  test -s writing/index.html
  nginx -t'
# Detached, with a limit: a service that wrongly keeps running must fail here,
# not block the gate.
docker run -d --name "$id" --network none "$contact" >/dev/null
for _ in $(seq 1 30); do
  [[ $(docker inspect --format '{{.State.Running}}' "$id") == true ]] || break
  sleep 1
done
if [[ $(docker inspect --format '{{.State.Running}} {{.State.ExitCode}}' "$id") =~ ^(true|false\ 0$) ]]; then
  echo 'Contact service unexpectedly started without SMTP configuration' >&2
  exit 1
fi
docker logs "$id" >"$run/contact.log" 2>&1
grep -q 'SMTP_PASSWORD is not set' "$run/contact.log"
printf 'Verified both local linux/amd64 images; no publish or deployment\n'
