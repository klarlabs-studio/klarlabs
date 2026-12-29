# klarlabs-site-contact

Delivers the klarlabs.de contact form (`/contact/`) by email. Standard library only.

It runs as a second container in the site's pod and listens on `127.0.0.1:8081`.
nginx forwards `POST /contact/send` to it (see `apps/klarlabs.de/nginx.conf`).
Every outcome is a 303 redirect to a static result page, so the form works
without JavaScript.

- **Checks:** same origin (Origin, or Referer when there is no Origin); body at
  most 16 KB; name 1–100 characters, a bare email address, message 10–5000
  characters; no line breaks or control characters in name or email.
- **Honeypot:** a filled-in `website` field gets the "sent" page; nothing is sent.
- **Rate limit:** 5 messages per client address and 30 in total per hour,
  in memory only. Addresses are never logged.
- **Delivery:** SMTP with implicit TLS on port 465, otherwise STARTTLS is
  required; 10-second timeout. From the site's own mailbox, Reply-To the visitor.
- **Storage and logs:** nothing is stored; logs record only the outcome.

## Configuration

From the Kubernetes Secret `klarlabs-site-contact-smtp`; the service refuses to
start if any is missing:

| Variable | Meaning |
| --- | --- |
| `SMTP_HOST` | SMTP server |
| `SMTP_PORT` | `465` (implicit TLS) or `587` (STARTTLS) |
| `SMTP_USERNAME`, `SMTP_PASSWORD` | Mailbox login |
| `MAIL_FROM` | Sender, the site's own mailbox, e.g. `klarlabs.de <contact@…>` |
| `MAIL_TO` | Recipient |

Optional: `LISTEN_ADDR` (default `127.0.0.1:8081`), `SITE_ORIGIN` (default `https://klarlabs.de`).

`klarlabs-site-contact -healthcheck` exits 0 when the running instance answers;
use it to look at a running one. The site's pod has no probe on it on purpose: a
restart of this container would make the whole pod unready, the site included.

## Test

```sh
go test -race ./...
```
