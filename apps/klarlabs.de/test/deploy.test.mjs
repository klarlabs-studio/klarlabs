// The contact container in the RollOps Deployment must match what the repo
// builds: the image deploy-site.yml pushes, the binary the Dockerfile ships,
// and the Secret the service reads. And it must never be able to take the
// site out of service: no readiness probe, no exposed port.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const rollops = read('../../../.rollops/rollops.yaml');
const deploy = read('../../../.github/workflows/deploy-site.yml');
const dockerfile = read('../../klarlabs-site-contact/Dockerfile');
const readme = read('../../klarlabs-site-contact/README.md');

/** The contact container's block in the embedded manifest, up to the next pod-level key. */
const container = rollops.match(/\n( +)- name: contact\n([\s\S]*?)\n\1[a-zA-Z]/)?.[2];

test('the RollOps Deployment runs the contact service next to the site', () => {
  assert.ok(container, 'a container named contact in .rollops/rollops.yaml');
  assert.match(rollops, /\n +containers:\n +- image: ghcr\.io\/klarlabs-studio\/klarlabs-site:/, 'the site container stays first');
});

test('it runs the image deploy-site.yml publishes', () => {
  const published = deploy.match(/images: (ghcr\.io\/klarlabs-studio\/klarlabs-site-contact)\n/)?.[1];
  assert.ok(published, 'deploy-site.yml publishes the contact image');
  assert.match(container, new RegExp(`(?:^|\\n) +image: ${published.replace(/[./]/g, '\\$&')}:latest\\n`));
});

test('it reads the Secret the service documents', () => {
  assert.match(container, /envFrom:\n +- secretRef:\n +name: klarlabs-site-contact-smtp\n/);
  assert.ok(readme.includes('`klarlabs-site-contact-smtp`'), 'the README names the same Secret');
});

test('its probe runs the binary the image ships', () => {
  const binary = dockerfile.match(/^ENTRYPOINT \["([^"]+)"\]/m)?.[1];
  assert.ok(binary, 'the Dockerfile has an exec-form ENTRYPOINT');
  assert.match(container, new RegExp(`livenessProbe:\\n +exec:\\n +command: \\["${binary}", "-healthcheck"\\]`));
});

test('it cannot take the site out of service or out of the pod', () => {
  assert.ok(!/readinessProbe/.test(container), 'no readiness probe: a failing one would make the whole pod unready');
  assert.ok(!/ports:/.test(container), 'no port: the service listens on the loopback interface only');
  assert.match(container, /readOnlyRootFilesystem: true/);
  assert.match(container, /allowPrivilegeEscalation: false/);
  assert.match(container, /drop:\n +- ALL/);
});

// What RollOps deploys (.rollops/v1/klarlabs-klarlabs-site.json).
const workload = read('../../../deploy/k8s/klarlabs-site.yaml');
const release = JSON.parse(read('../../../.rollops/v1/klarlabs-klarlabs-site.json'));
const kiln = read('../../../.kiln.yaml');
const running = workload.match(/\n( +)- name: contact\n([\s\S]*?)\n(?:---|\1[a-zA-Z-])/)?.[2];

test('the workload runs the site image of the declared release', () => {
  const [{ locator }] = release.release.artifacts;
  assert.match(locator, /^ghcr\.io\/klarlabs-studio\/klarlabs-site@sha256:[0-9a-f]{64}$/);
  assert.match(release.release.source.revision, /^[0-9a-f]{40}$/);
  assert.equal(release.workload.container, 'site');
  assert.ok(workload.includes(`- name: site\n          image: ${locator}\n`), 'the break-glass file names the same digest');
});

test('the workload runs the contact service Kiln publishes, pinned and without a probe', () => {
  assert.ok(running, 'a container named contact in deploy/k8s/klarlabs-site.yaml');
  const image = running.match(/image: (\S+)@sha256:[0-9a-f]{64}\n/)?.[1];
  assert.ok(image && kiln.includes(`image: ${image}\n`), 'its image is pinned by digest and built by Kiln');
  assert.match(running, /envFrom:\n +- secretRef:\n +name: klarlabs-site-contact-smtp\n/);
  assert.ok(!/Probe:|ports:/.test(running), 'no probe that could restart it or make the pod unready, and no port');
  assert.match(running, /readOnlyRootFilesystem: true/);
  assert.match(running, /allowPrivilegeEscalation: false/);
  assert.match(running, /drop:\n +- ALL/);
});
