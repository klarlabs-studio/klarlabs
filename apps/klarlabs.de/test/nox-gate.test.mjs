// scripts/ci/nox-gate.sh: only a committed baseline may decide what the gate
// reports. Runs the script with a stand-in for nox that writes down its calls.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../../../scripts/ci/nox-gate.sh', import.meta.url));
const version = readFileSync(script, 'utf8').match(/'nox ([\d.]+) \('/)[1];

/** Runs the gate in a new repository; prepare(repo, git) sets it up. */
function gate(prepare) {
  const root = mkdtempSync(join(tmpdir(), 'nox-gate-'));
  try {
    const repo = join(root, 'repo');
    const bin = join(root, 'bin');
    mkdirSync(join(repo, '.nox'), { recursive: true });
    mkdirSync(bin);
    const env = { PATH: bin + delimiter + process.env.PATH, HOME: root, TMPDIR: root, CALLS: join(root, 'calls'), GIT_CONFIG_NOSYSTEM: '1' };
    writeFileSync(join(bin, 'nox'), `#!/bin/sh\necho "$*" >> "$CALLS"\n[ "$1" = version ] && echo "nox ${version} (test)"\nexit 0\n`);
    chmodSync(join(bin, 'nox'), 0o755);
    const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.test', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...args], { cwd: repo, env, stdio: 'pipe' });
    git('init', '-q');
    copyFileSync(script, join(repo, 'nox-gate.sh'));
    git('add', 'nox-gate.sh');
    git('commit', '-qm', 'start');
    prepare(repo, git);
    const run = spawnSync('bash', ['nox-gate.sh'], { cwd: repo, env, encoding: 'utf8' });
    return { status: run.status, stderr: run.stderr, asked: readFileSync(env.CALLS, 'utf8').includes('ci-gate') };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const baseline = (repo, text = '{}') => writeFileSync(join(repo, '.nox', 'baseline.json'), text);

test('without a baseline the gate decides', () => {
  assert.deepEqual(gate(() => {}), { status: 0, stderr: '', asked: true });
});

test('a committed baseline counts', () => {
  const result = gate((repo, git) => { baseline(repo); git('add', '-f', '.nox'); git('commit', '-qm', 'baseline'); });
  assert.deepEqual(result, { status: 0, stderr: '', asked: true });
});

test('a baseline left behind in the working tree stops the gate', () => {
  const result = gate((repo) => baseline(repo));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /not committed/);
  assert.equal(result.asked, false);
});

test('so does one that is not the committed one', () => {
  for (const [name, prepare] of [
    ['ignored', (repo) => { writeFileSync(join(repo, '.git', 'info', 'exclude'), '.nox\n'); baseline(repo); }],
    ['staged', (repo, git) => { baseline(repo); git('add', '-f', '.nox'); }],
    ['changed', (repo, git) => { baseline(repo); git('add', '-f', '.nox'); git('commit', '-qm', 'baseline'); baseline(repo, '{"more":1}'); }],
    ['hidden from git status', (repo, git) => { baseline(repo); git('add', '-f', '.nox'); git('commit', '-qm', 'baseline'); git('update-index', '--assume-unchanged', '.nox/baseline.json'); baseline(repo, '{"more":1}'); }],
    ['removed', (repo, git) => { baseline(repo); git('add', '-f', '.nox'); git('commit', '-qm', 'baseline'); rmSync(join(repo, '.nox', 'baseline.json')); }],
    ['a committed link to a file that is not', (repo, git) => { symlinkSync('../other.json', join(repo, '.nox', 'baseline.json')); git('add', '-f', '.nox'); git('commit', '-qm', 'link'); writeFileSync(join(repo, 'other.json'), '{}'); }],
  ]) {
    const result = gate(prepare);
    assert.equal(result.status, 1, name);
    assert.equal(result.asked, false, name);
  }
});
