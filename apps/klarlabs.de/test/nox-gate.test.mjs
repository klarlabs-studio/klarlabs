// scripts/ci/nox-gate.sh: only a committed baseline may decide what the gate
// reports. Runs the script with a stand-in for nox that writes down its calls.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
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
    writeFileSync(join(bin, 'nox'), `#!/bin/sh\necho "$*" >> "$CALLS"\n[ "$1" = version ] && echo "nox ${version} (test)"\n[ "$1" = scan ] && ls -A > "$CALLS.scanned"\nwhile [ $# -gt 0 ]; do [ "$1" = --baseline ] && [ -e "$2" ] && cat "$2" > "$CALLS.baseline"; shift; done\nexit 0\n`);
    chmodSync(join(bin, 'nox'), 0o755);
    const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.test', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...args], { cwd: repo, env, stdio: 'pipe' });
    git('init', '-q');
    copyFileSync(script, join(repo, 'nox-gate.sh'));
    git('add', 'nox-gate.sh');
    git('commit', '-qm', 'start');
    prepare(repo, git);
    const run = spawnSync('bash', ['nox-gate.sh'], { cwd: repo, env, encoding: 'utf8' });
    return {
      status: run.status,
      asked: readFileSync(env.CALLS, 'utf8').includes('ci-gate'),
      scanned: existsSync(`${env.CALLS}.scanned`) ? readFileSync(`${env.CALLS}.scanned`, 'utf8').trim().split('\n').sort() : [],
      baseline: existsSync(`${env.CALLS}.baseline`) ? readFileSync(`${env.CALLS}.baseline`, 'utf8') : null,
    };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const write = (repo, text) => writeFileSync(join(repo, '.nox', 'baseline.json'), text);
const commit = (git) => { git('add', '-f', '.nox'); git('commit', '-qm', 'baseline'); };
const passes = (baseline) => ({ status: 0, asked: true, scanned: baseline ? ['.nox', 'nox-gate.sh'] : ['nox-gate.sh'], baseline });

test('the gate runs without a baseline, and with a committed one', () => {
  assert.deepEqual(gate(() => {}), passes(null));
  assert.deepEqual(gate((repo, git) => { write(repo, 'committed'); commit(git); }), passes('committed'));
});

test('a baseline that is not committed has no say', () => {
  assert.deepEqual(gate((repo) => write(repo, 'left behind')), passes(null), 'untracked');
  assert.deepEqual(gate((repo, git) => { write(repo, 'staged'); git('add', '-f', '.nox'); }), passes(null), 'staged');
});

test('nor has any other file that is not committed', () => {
  assert.deepEqual(gate((repo) => { writeFileSync(join(repo, '.noxignore'), '*'); writeFileSync(join(repo, '.nox.yaml'), 'scan: {}'); }), passes(null));
});

test('every committed file is scanned, also one left out of an export', () => {
  const { scanned } = gate((repo, git) => {
    writeFileSync(join(repo, '.gitattributes'), 'hidden.js export-ignore\n');
    writeFileSync(join(repo, 'hidden.js'), '1');
    git('add', '.');
    git('commit', '-qm', 'files');
  });
  assert.deepEqual(scanned, ['.gitattributes', 'hidden.js', 'nox-gate.sh']);
});

test('nor has a change to the committed one', () => {
  const file = (repo) => join(repo, '.nox', 'baseline.json');
  for (const [name, change] of [
    ['changed', (repo) => write(repo, 'more')],
    ['hidden from git status', (repo, git) => { git('update-index', '--assume-unchanged', '.nox/baseline.json'); write(repo, 'more'); }],
    ['removed', (repo) => rmSync(file(repo))],
    ['a link', (repo) => { rmSync(file(repo)); writeFileSync(join(repo, 'other.json'), 'more'); symlinkSync('../other.json', file(repo)); }],
  ]) {
    assert.deepEqual(gate((repo, git) => { write(repo, 'committed'); commit(git); change(repo, git); }), passes('committed'), name);
  }
});

test('a committed link stops the gate', () => {
  const result = gate((repo, git) => { symlinkSync('../other.json', join(repo, '.nox', 'baseline.json')); commit(git); writeFileSync(join(repo, 'other.json'), 'more'); });
  assert.deepEqual(result, { status: 1, asked: false, scanned: [], baseline: null });
});
