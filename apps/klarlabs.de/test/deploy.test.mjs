// What RollOps deploys (.rollops/v1/klarlabs-klarlabs-site.json) must match what
// the repo builds: the images Kiln publishes, and the Secret the mail service
// reads. And the mail service must not be able to take the site out of service
// through a probe or a port.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const readme = read('../../klarlabs-site-contact/README.md');
const kiln = read('../../../.kiln.yaml');
const workload = read('../../../deploy/k8s/klarlabs-site.yaml');
const release = JSON.parse(read('../../../.rollops/v1/klarlabs-klarlabs-site.json'));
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
  assert.ok(readme.includes('`klarlabs-site-contact-smtp`'), 'the README names the same Secret');
  assert.ok(!/Probe:|ports:/.test(running), 'no probe that could restart it or make the pod unready, and no port');
  assert.match(running, /readOnlyRootFilesystem: true/);
  assert.match(running, /allowPrivilegeEscalation: false/);
  assert.match(running, /drop:\n +- ALL/);
});
