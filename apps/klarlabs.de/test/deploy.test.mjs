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
