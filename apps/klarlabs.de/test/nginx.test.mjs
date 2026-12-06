// The site's nginx access log must never contain a full client address.
//
// Two layers:
// 1. The config itself: every log format uses only the shortened address
//    variables, every server logs with such a format, and the address maps,
//    evaluated here the way nginx evaluates them, shorten every input.
// 2. Where Docker is available (CI runners), the real nginx image runs this
//    config and its log lines are checked.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const CONF_PATH = new URL('../nginx.conf', import.meta.url).pathname;
const IMAGE = readFileSync(new URL('../Dockerfile', import.meta.url), 'utf8').match(/^FROM (nginx\S+)/m)?.[1];

/** The config without comments. */
const conf = readFileSync(CONF_PATH, 'utf8').replace(/#[^\n]*/g, '');

/** Variables that hold a client address, or part of one, in full. */
const FULL_ADDRESS = [
  '$remote_addr',
  '$binary_remote_addr',
  '$realip_remote_addr',
  '$http_x_forwarded_for',
  '$proxy_add_x_forwarded_for',
  '$http_x_real_ip',
  '$http_forwarded',
  '$forwarded_client',
];

/** Each log_format: its name and the concatenated format string. */
const logFormats = [...conf.matchAll(/log_format\s+(\S+)\s+((?:'[^']*'\s*)+);/g)].map(([, name, parts]) => ({
  name,
  format: [...parts.matchAll(/'([^']*)'/g)].map(([, p]) => p).join(''),
}));

/** Each map block: source and target variable, and its rules in order. */
const maps = Object.fromEntries(
  // A map block ends at a closing brace on its own line: its regexes contain braces.
  [...conf.matchAll(/map\s+(\$\w+)\s+(\$\w+)\s*\{([\s\S]*?)\n\}/g)].map(([, source, target, body]) => {
    const rules = [...body.matchAll(/^\s*("[^"]*"|\S+)\s+("[^"]*"|\S+)\s*;/gm)].map(([, key, value]) => ({
      key: key.replace(/^"|"$/g, ''),
      value: value.replace(/^"|"$/g, ''),
    }));
    return [target, { source, rules }];
  }),
);

/** Evaluates a map for one input, as nginx does: exact keys, then regexes in order, then default. */
const evaluate = (target, input) => {
  const { rules } = maps[target];
  const exact = rules.find((r) => !r.key.startsWith('~') && r.key !== 'default' && r.key === input);
  if (exact) return exact.value;
  for (const { key, value } of rules) {
    if (!key.startsWith('~')) continue;
    const insensitive = key.startsWith('~*');
    const match = new RegExp(key.slice(insensitive ? 2 : 1), insensitive ? 'i' : '').exec(input);
    if (match) return value.replace(/\$(\w+)/g, (_, name) => match.groups?.[name] ?? match[name] ?? '');
  }
  return rules.find((r) => r.key === 'default')?.value ?? '';
};

const SHORTENED = [
  ['203.0.113.77', '203.0.113.0'],
  ['10.42.1.9', '10.42.1.0'],
  ['2001:db8:85a3:8d3:1319:8a2e:370:7348', '2001:db8:85a3::'],
  ['2001:DB8:85A3::7348', '2001:DB8:85A3::'],
  ['2a01:4f8::1', '2a01:4f8::'],
  ['fe80::1%eth0', 'fe80::'],
  ['::1', '::'],
  ['::ffff:203.0.113.77', '::'],
  ['', '-'],
  ['unknown', '-'],
  ['203.0.113.77.evil', '-'],
];

test('every log format uses only shortened client addresses', () => {
  assert.ok(logFormats.length > 0, 'the config defines its own log format');
  for (const { name, format } of logFormats) {
    for (const variable of FULL_ADDRESS) {
      assert.ok(!new RegExp(`\\${variable}(?!\\w)`).test(format), `log_format ${name} uses ${variable}`);
    }
    assert.match(format, /\$remote_addr_short\b/, `log_format ${name} logs the shortened peer address`);
    assert.match(format, /\$forwarded_client_short\b/, `log_format ${name} logs the shortened client address`);
  }
});

test('every server logs with a shortened format', () => {
  const formats = new Set(logFormats.map((f) => f.name));
  const servers = conf.split(/\bserver\s*\{/).slice(1);
  assert.ok(servers.length > 0);
  for (const server of servers) {
    const logs = [...server.matchAll(/access_log\s+([^;]+);/g)].map(([, args]) => args.trim().split(/\s+/));
    assert.ok(logs.length > 0, `a server block sets its own access_log: ${server.slice(0, 80)}`);
    for (const [path, format] of logs) {
      assert.ok(path === 'off' || formats.has(format), `access_log ${path} uses a shortened format, not ${format ?? 'the default'}`);
    }
  }
});

test('the address maps shorten IPv4 to /24 and IPv6 to /48, and drop anything else', () => {
  for (const [input, expected] of SHORTENED) {
    assert.equal(evaluate('$remote_addr_short', input), expected, `$remote_addr ${input || '(empty)'}`);
  }
});

test('the forwarded client is the last X-Forwarded-For entry, shortened', () => {
  const cases = [
    ['203.0.113.77', '203.0.113.0'],
    ['198.51.100.23, 203.0.113.77', '203.0.113.0'],
    ['198.51.100.23,2001:db8:85a3:8d3::1', '2001:db8:85a3::'],
    ['', '-'],
    ['spoofed, garbage', '-'],
  ];
  for (const [header, expected] of cases) {
    const client = evaluate('$forwarded_client', header);
    assert.equal(evaluate('$forwarded_client_short', client), expected, `X-Forwarded-For: ${header || '(empty)'}`);
  }
});

test('redirects inside the site are relative, not to the internal port', () => {
  const main = conf.split(/\bserver\s*\{/).slice(1).find((server) => /default_server/.test(server));
  assert.match(main, /^\s*absolute_redirect\s+off\s*;/m, 'the site server sets absolute_redirect off');
});

const docker = spawnSync('docker', ['info'], { stdio: 'ignore' }).status === 0;

test('the real nginx image logs only shortened addresses and redirects relatively', { skip: !docker && 'Docker is not available here' }, () => {
  assert.ok(IMAGE, 'the Dockerfile names the nginx image');
  const root = mkdtempSync(join(tmpdir(), 'klarlabs-nginx-'));
  writeFileSync(join(root, 'index.html'), '<!doctype html><title>t</title>');
  chmodSync(root, 0o755); // readable by the image's unprivileged nginx user
  const name = `klarlabs-nginx-test-${process.pid}`;
  const run = (...args) => spawnSync('docker', args, { encoding: 'utf8', timeout: 120_000 });

  const started = run(
    'run', '-d', '--name', name,
    '-v', `${CONF_PATH}:/etc/nginx/conf.d/default.conf:ro`,
    '-v', `${root}:/usr/share/nginx/html:ro`,
    IMAGE,
  );
  assert.equal(started.status, 0, started.stderr);
  try {
    const request = (forwardedFor) =>
      run('exec', name, 'wget', '-q', '-O', '/dev/null', '--header', `X-Forwarded-For: ${forwardedFor}`, 'http://127.0.0.1:8080/');
    // Wait until nginx answers, then send the real requests.
    for (let i = 0; i < 50 && request('192.0.2.1').status !== 0; i++) spawnSync('sleep', ['0.2']);
    request('198.51.100.23, 203.0.113.77');
    request('2001:db8:85a3:8d3:1319:8a2e:370:7348');

    const redirect = run('exec', name, 'wget', '-S', '-O', '/dev/null', 'http://127.0.0.1:8080/products/iri/');
    assert.match(redirect.stderr, /^\s*Location: \/products\/kraftsport-coach\/\s*$/m, `redirect Location is relative:\n${redirect.stderr}`);

    const logs = run('logs', name);
    const lines = (logs.stdout + logs.stderr).split('\n').filter((l) => l.includes('"GET / HTTP'));
    assert.ok(lines.length >= 3, `access log lines were written:\n${logs.stdout}${logs.stderr}`);
    const all = lines.join('\n');
    for (const full of ['198.51.100.23', '203.0.113.77', '2001:db8:85a3:8d3', '127.0.0.1', '192.0.2.1']) {
      assert.ok(!all.includes(full), `log contains the full address ${full}:\n${all}`);
    }
    assert.match(all, /^127\.0\.0\.0 /m, 'peer address is shortened');
    assert.match(all, /"203\.0\.113\.0"$/m, 'forwarded IPv4 client is shortened');
    assert.match(all, /"2001:db8:85a3::"$/m, 'forwarded IPv6 client is shortened');
  } finally {
    run('rm', '-f', name);
  }
});
