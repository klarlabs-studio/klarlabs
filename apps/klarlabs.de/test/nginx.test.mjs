// The site's nginx config: the access log never contains a full client
// address, redirects stay relative, and the contact form reaches its service.
//
// Two layers:
// 1. The config itself: every log format uses only the shortened address
//    variables, every server logs with such a format, and the address maps,
//    evaluated here the way nginx evaluates them, shorten every input.
// 2. Where Docker is available (CI runners), the real nginx image runs this
//    config and its responses and log lines are checked. Where Go is
//    available too, the contact service runs next to it, as in the pod.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, chmodSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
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

test('the contact form is proxied to the service in the same pod', () => {
  const location = conf.match(/location\s*=\s*\/contact\/send\s*\{([^}]*)\}/)?.[1];
  assert.ok(location, 'a location for POST /contact/send');
  assert.match(location, /proxy_pass\s+http:\/\/127\.0\.0\.1:8081\s*;/, 'proxied to the loopback service');
  assert.match(location, /proxy_set_header\s+X-Client-Addr\s+\$contact_client\s*;/, 'passes the client address for the rate limit');
  assert.match(location, /proxy_set_header\s+X-Forwarded-For\s+""\s*;/, 'does not pass on what the client claimed');
  assert.match(location, /error_page\s+413\s*=\s*@contact_invalid\s*;/, 'an oversized body leads to the invalid page');
  assert.match(location, /error_page\s+502\s+503\s+504\s*=\s*@contact_failed\s*;/, 'a missing service leads to the failed page');
  assert.match(conf, /location\s+@contact_invalid\s*\{\s*return\s+303\s+\/contact\/invalid\/\s*;/);
  assert.match(conf, /location\s+@contact_failed\s*\{\s*return\s+303\s+\/contact\/failed\/\s*;/);

  // nginx and the service cap the body at the same size.
  const goMax = readFileSync(new URL('../../klarlabs-site-contact/handler.go', import.meta.url), 'utf8').match(/const maxBody = (\d+) << 10/)?.[1];
  assert.match(location, new RegExp(`client_max_body_size\\s+${goMax}k\\s*;`), `client_max_body_size matches the service's ${goMax} KB`);
});

test('the contact client is the forwarded client, or the peer without one', () => {
  assert.equal(evaluate('$contact_client', ''), '$remote_addr');
  assert.equal(evaluate('$contact_client', '203.0.113.77'), '$forwarded_client');
});

const docker = spawnSync('docker', ['info'], { stdio: 'ignore' }).status === 0;
const go = spawnSync('go', ['version'], { stdio: 'ignore' }).status === 0;

describe('the real nginx image', { skip: !docker && 'Docker is not available here' }, () => {
  const name = `klarlabs-nginx-test-${process.pid}`;
  const run = (...args) => spawnSync('docker', args, { encoding: 'utf8', timeout: 120_000 });
  /** BusyBox wget inside the container; -S prints the response headers to stderr. */
  const wget = (...args) => run('exec', name, 'wget', '-S', '-O', '/dev/null', ...args);
  const location = (result) => result.stderr.match(/^\s*Location: (\S+)/m)?.[1];
  const status = (result) => Number(result.stderr.match(/^\s*HTTP\/1\.1 (\d{3})/m)?.[1]);
  let root;

  before(() => {
    assert.ok(IMAGE, 'the Dockerfile names the nginx image');
    root = mkdtempSync(join(tmpdir(), 'klarlabs-nginx-'));
    writeFileSync(join(root, 'index.html'), '<!doctype html><title>t</title>');
    for (const page of ['sent', 'invalid', 'limited', 'failed']) {
      mkdirSync(join(root, 'contact', page), { recursive: true });
      writeFileSync(join(root, 'contact', page, 'index.html'), `<!doctype html><title>${page}</title>`);
    }
    chmodSync(root, 0o755); // readable by the image's unprivileged nginx user
    const started = run(
      'run', '-d', '--name', name,
      '-v', `${CONF_PATH}:/etc/nginx/conf.d/default.conf:ro`,
      '-v', `${root}:/usr/share/nginx/html:ro`,
      IMAGE,
    );
    assert.equal(started.status, 0, started.stderr);
    // Wait until nginx answers.
    for (let i = 0; i < 50 && run('exec', name, 'wget', '-q', '-O', '/dev/null', 'http://127.0.0.1:8080/').status !== 0; i++) {
      spawnSync('sleep', ['0.2']);
    }
  });

  after(() => run('rm', '-f', name));

  test('logs only shortened addresses', () => {
    const request = (forwardedFor) =>
      run('exec', name, 'wget', '-q', '-O', '/dev/null', '--header', `X-Forwarded-For: ${forwardedFor}`, 'http://127.0.0.1:8080/');
    request('198.51.100.23, 203.0.113.77');
    request('2001:db8:85a3:8d3:1319:8a2e:370:7348');

    const logs = run('logs', name);
    const lines = (logs.stdout + logs.stderr).split('\n').filter((l) => l.includes('"GET / HTTP'));
    assert.ok(lines.length >= 3, `access log lines were written:\n${logs.stdout}${logs.stderr}`);
    const all = lines.join('\n');
    for (const full of ['198.51.100.23', '203.0.113.77', '2001:db8:85a3:8d3', '127.0.0.1']) {
      assert.ok(!all.includes(full), `log contains the full address ${full}:\n${all}`);
    }
    assert.match(all, /^127\.0\.0\.0 /m, 'peer address is shortened');
    assert.match(all, /"203\.0\.113\.0"$/m, 'forwarded IPv4 client is shortened');
    assert.match(all, /"2001:db8:85a3::"$/m, 'forwarded IPv6 client is shortened');
  });

  test('redirects relatively', () => {
    assert.equal(location(wget('http://127.0.0.1:8080/products/iri/')), '/products/kraftsport-coach/');
  });

  test('sends the contact form to the failed page while the service is down', () => {
    const result = wget('--post-data', 'name=Ada', 'http://127.0.0.1:8080/contact/send');
    assert.equal(status(result), 303, result.stderr);
    assert.equal(location(result), '/contact/failed/');
  });

  test('refuses an oversized contact form before the service sees it', () => {
    const result = wget('--post-data', `message=${'a'.repeat(20_000)}`, 'http://127.0.0.1:8080/contact/send');
    assert.equal(status(result), 303, result.stderr);
    assert.equal(location(result), '/contact/invalid/');
  });

  describe('with the contact service running', { skip: !go && 'Go is not available here' }, () => {
    const form = 'name=Ada+Lovelace&email=ada%40example.org&message=I+would+like+to+talk+about+Vorhut.';
    const post = (body, ...headers) =>
      wget(...headers.flatMap((h) => ['--header', h]), '--post-data', body, 'http://127.0.0.1:8080/contact/send');

    before(() => {
      const arch = run('info', '--format', '{{.Architecture}}').stdout.trim();
      const goarch = { x86_64: 'amd64', aarch64: 'arm64' }[arch] ?? arch;
      const binary = join(root, 'bin', 'klarlabs-site-contact');
      const built = spawnSync('go', ['build', '-o', binary, '.'], {
        cwd: dirname(new URL('../../klarlabs-site-contact/go.mod', import.meta.url).pathname),
        env: { ...process.env, CGO_ENABLED: '0', GOOS: 'linux', GOARCH: goarch },
        encoding: 'utf8',
        timeout: 300_000,
      });
      assert.equal(built.status, 0, built.stderr);
      assert.equal(run('cp', binary, `${name}:/tmp/klarlabs-site-contact`).status, 0);
      // SMTP points at a closed port: these tests stop before delivery.
      const started = run(
        'exec', '-d',
        '-e', 'SMTP_HOST=127.0.0.1', '-e', 'SMTP_PORT=2525', '-e', 'SMTP_USERNAME=test', '-e', 'SMTP_PASSWORD=test',
        '-e', 'MAIL_FROM=contact@klarlabs.test', '-e', 'MAIL_TO=owner@klarlabs.test',
        // docker exec output does not reach `docker logs`: keep it in a file.
        name, 'sh', '-c', 'exec /tmp/klarlabs-site-contact > /tmp/contact.log 2>&1',
      );
      assert.equal(started.status, 0, started.stderr);
      for (let i = 0; i < 50 && run('exec', name, '/tmp/klarlabs-site-contact', '-healthcheck').status !== 0; i++) {
        spawnSync('sleep', ['0.2']);
      }
    });

    test('an invalid submission reaches the service and gets its result page', () => {
      const result = post('name=Ada&email=nope&message=short', 'Origin: https://klarlabs.de');
      assert.equal(location(result), '/contact/invalid/', result.stderr);
    });

    test('a filled honeypot gets the sent page', () => {
      const result = post(`${form}&website=https%3A%2F%2Fspam.example`, 'Origin: https://klarlabs.de');
      assert.equal(location(result), '/contact/sent/', result.stderr);
    });

    test('a cross-site submission is refused', () => {
      const result = post(form, 'Origin: https://evil.example');
      assert.equal(status(result), 403, result.stderr);
    });

    test('a delivery failure gets the failed page', () => {
      const result = post(form, 'Origin: https://klarlabs.de', 'X-Forwarded-For: 203.0.113.77');
      assert.equal(location(result), '/contact/failed/', result.stderr);
    });

    test('the rate limit counts the forwarded client, not nginx', () => {
      const from = (client) => post(form, 'Origin: https://klarlabs.de', `X-Forwarded-For: 192.0.2.1, ${client}`);
      for (let i = 0; i < 5; i++) assert.equal(location(from('198.51.100.9')), '/contact/failed/', `message ${i + 1}`);
      assert.equal(location(from('198.51.100.9')), '/contact/limited/', 'the 6th message from one client is limited');
      assert.equal(location(from('198.51.100.10')), '/contact/failed/', 'another client is not limited');
    });

    test('the service logs no submission data and no address', () => {
      const all = run('exec', name, 'cat', '/tmp/contact.log').stdout;
      for (const outcome of ['invalid', 'honeypot', 'forbidden', 'failed']) {
        assert.match(all, new RegExp(`"outcome":"${outcome}"`), `the service logged the ${outcome} outcome:\n${all}`);
      }
      for (const value of ['Ada', 'ada@example.org', 'Vorhut', '203.0.113.77', '198.51.100']) {
        assert.ok(!all.includes(value), `container log contains ${value}:\n${all}`);
      }
    });
  });
});
