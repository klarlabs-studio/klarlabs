# The site moves to Kiln

The images for the site and its contact service are built by GitHub Actions
today. They move to Kiln, which signs what it builds. This happens in steps,
and the running site changes only in the last one.

1. **Check only (done).** Kiln checks changes and publishes nothing. The checks
   on GitHub stay. `deploy-site.yml` no longer starts by itself; it can be
   started by hand until Kiln has taken over.
2. **Signed trial (done).** A version tag like `v0.1.0` lets Kiln publish.
   relicta plans the version, writes the notes and records the approval. The
   signed tag is set by hand, because relicta cannot sign tags yet. Nothing
   reacts to the tag by itself: somebody starts Kiln for it. Kiln builds and
   signs both images from one reviewed commit. `latest` does not move. The
   signature and both images are checked.
3. **Switch (done, 29 December 2026).** RollOps rolls out the signed site image by its digest, with
   the mail service of the contact form beside it. The previous digest stays
   noted as the way back. `deploy-site.yml` is still there and is removed next.

Each step is reviewed on its own.

## Temporary dependency pins

`package.json` pins a few packages below SVGO to newer major versions than SVGO
asks for. `scripts/ci/svgo-compat.mjs` compares the output with the one from
before, and stops when SVGO itself changes. Remove the pins and the script once
an SVGO release brings these versions.
