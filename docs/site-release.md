# How the site is released

Kiln builds and signs the images of the site and of its contact service.
RollOps rolls them out. GitHub Actions checks changes, but publishes no image.

1. **Change.** A pull request, with Warden and the checks on GitHub. Merging it
   does not change the running site.
2. **Version.** relicta plans the version, writes the notes and records the
   approval. The signed tag, such as `v0.1.0`, is set by hand, because relicta
   cannot sign tags yet.
3. **Build.** Nothing reacts to the tag by itself: somebody starts Kiln for it.
   Kiln builds and signs both images from the tagged commit. No tag that
   something else may follow is moved, `latest` included.
4. **Check.** For both images, in a clone of this repository that has Warden's
   notes:

   ```sh
   kiln verify --dir . --trusted-keys <signer> --key <cosign.pub> <image>@<digest>
   ```

5. **Rollout.** A second pull request names the version, its commit and the
   digests, in `.rollops/v1/klarlabs-klarlabs-site.json` and
   `deploy/k8s/klarlabs-site.yaml`. **Merging it is the rollout.** The version
   before it is the way back.

## Temporary dependency pins

`package.json` pins a few packages below SVGO to newer major versions than SVGO
asks for. `scripts/ci/svgo-compat.mjs` compares the output with the one from
before, and stops when SVGO itself changes. Remove the pins and the script once
an SVGO release brings these versions.
