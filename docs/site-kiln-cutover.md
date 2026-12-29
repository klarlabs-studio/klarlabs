# The site moves to Kiln

The images for the site and its contact service are built by GitHub Actions
today. They move to Kiln, which signs what it builds. This happens in steps,
and the running site changes only in the last one.

1. **Check only (done).** Kiln checks changes and publishes nothing. The checks
   on GitHub stay. `deploy-site.yml` no longer starts by itself; it can be
   started by hand until Kiln has taken over.
2. **Signed trial (now).** A version tag like `v0.1.0` lets Kiln publish.
   relicta plans the version,
   writes the notes and sets the signed tag. Nothing reacts to the tag by
   itself: somebody starts Kiln for it. Kiln
   builds and signs both images from one reviewed
   commit, under a version tag of its own. `latest` does not move. The
   signature and both images are checked.
3. **Switch.** RollOps rolls out the signed site image by its digest. The
   previous digest stays noted as the way back. After that, `deploy-site.yml`
   is removed.

Each step is reviewed on its own. The contact image is published but is not
part of the running site yet.

## Temporary dependency pins

`package.json` pins a few packages below SVGO to newer major versions than SVGO
asks for. `scripts/ci/svgo-compat.mjs` compares the output with the one from
before, and stops when SVGO itself changes. Remove the pins and the script once
an SVGO release brings these versions.
