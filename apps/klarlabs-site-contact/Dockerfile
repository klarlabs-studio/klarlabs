# Build context: this directory
# docker build -t klarlabs-site-contact apps/klarlabs-site-contact
FROM golang:1.27.5-alpine AS build
WORKDIR /src
COPY go.mod ./
COPY *.go ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/klarlabs-site-contact .

# Static binary, CA certificates for SMTP over TLS, no shell, non-root.
FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /out/klarlabs-site-contact /klarlabs-site-contact
USER nonroot:nonroot
# Listens on 127.0.0.1:8081 only: nginx in the same pod is its one client.
EXPOSE 8081
ENTRYPOINT ["/klarlabs-site-contact"]
