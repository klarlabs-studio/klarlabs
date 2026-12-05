// Checks the built site (dist/) as a visitor without JavaScript, a crawler
// or an assistive technology receives it: the initial HTML alone.
// Regression test for #52 plus structural accessibility checks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;

const pages = (dir = DIST) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return pages(path);
    return name.endsWith('.html') ? [path] : [];
  });

/** HTML with scripts, styles and comments removed: what the reader gets. */
const content = (path) =>
  readFileSync(path, 'utf8')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

const text = (html) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;|&#\d+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'))?.[1];

/** Every native anchor: its opening tag, href and text content. */
const anchors = (html) =>
  [...html.matchAll(/(<a\b[^>]*>)([\s\S]*?)<\/a>/gi)].map(([, open, inner]) => ({
    open,
    href: attr(open, 'href'),
    label: text(inner) || attr(open, 'aria-label') || '',
  }));

/** The section with the given id, up to the next section. */
const section = (html, id) => {
  const start = html.search(new RegExp(`<section[^>]*\\sid="${id}"`));
  assert.ok(start >= 0, `section #${id} is in the initial HTML`);
  const end = html.indexOf('</section>', start);
  return html.slice(start, end);
};

const home = content(join(DIST, 'index.html'));

test('hero leads with the developer outcome and both calls to action', () => {
  const h1 = home.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  assert.equal(text(h1?.[1] ?? ''), 'Ship AI-built software with confidence.');
  const hrefs = anchors(home).map((a) => a.href);
  assert.ok(hrefs.includes('#products'), 'native link to developer tools');
  assert.ok(hrefs.includes('#evidence'), 'native link to engineering evidence');
});

test('featured products render name, job, maturity, example and next action in HTML', () => {
  const featured = section(home, 'products');
  const cards = [...featured.matchAll(/<article\b[\s\S]*?<\/article>/gi)].map(([html]) => html);
  assert.ok(cards.length >= 3, `at least three featured products, got ${cards.length}`);
  for (const card of cards) {
    const name = text(card.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i)?.[1] ?? '');
    assert.ok(name, 'card has a product heading');
    assert.match(card, /data-field="job"/, `${name}: job`);
    assert.match(card, /data-field="maturity"/, `${name}: maturity`);
    assert.match(card, /<code\b/, `${name}: example`);
    const next = anchors(card).find((a) => /data-field="next"/.test(a.open));
    assert.ok(next?.href && next.label, `${name}: next action is a native link`);
  }
  assert.match(featured, /href="https:\/\/nox-hq\.dev\/?"/, 'Nox links to its own site');
});

test('developer journey lists all four jobs with linked products', () => {
  const journey = section(home, 'journey');
  for (const job of ['Plan and remember', 'Build and automate', 'Verify and secure', 'Manage and operate']) {
    assert.ok(text(journey).includes(job), `job "${job}"`);
  }
  const links = anchors(journey);
  for (const name of ['Roady', 'Mnemos', 'Scout', 'Vee', 'Nox', 'Warden', 'TokenOps', 'RollOps', 'Chronos']) {
    assert.ok(links.some((a) => a.label.includes(name) && a.href), `${name} is a native link`);
  }
});

test('evidence section links writing to the products it measures', () => {
  const evidence = section(home, 'evidence');
  const links = anchors(evidence);
  assert.ok(links.some((a) => a.href?.startsWith('/writing/') && a.href !== '/writing/'), 'links an article');
  assert.ok(links.some((a) => a.href?.startsWith('/products/')), 'links a related product');
});

test('open-source directory renders every library as a native repository link with a language', () => {
  const oss = section(home, 'oss');
  const entries = [...oss.matchAll(/<li\b[^>]*data-oss[\s\S]*?<\/li>/gi)].map(([html]) => html);
  assert.ok(entries.length >= 10, `directory lists libraries, got ${entries.length}`);
  for (const entry of entries) {
    assert.ok(anchors(entry).some((a) => a.href?.startsWith('https://github.com/')), text(entry));
    assert.match(entry, /data-field="language"/, text(entry));
  }
  assert.match(oss, /Rust/, 'Rust library is listed');
});

test('ventures and labs are a separate section from the developer journey', () => {
  const studio = section(home, 'ventures');
  for (const name of ['Pet Medical', 'KraftSport Coach', 'Armada']) {
    assert.ok(text(studio).includes(name), name);
  }
  assert.ok(/Labs/.test(text(studio)), 'labs are marked');
});

test('footer links writing on this site', () => {
  const footer = home.slice(home.lastIndexOf('<footer'));
  assert.ok(anchors(footer).some((a) => a.href === '/writing/'), 'footer Writing link stays on klarlabs.de');
});

for (const path of pages()) {
  const name = relative(DIST, path);
  test(`accessibility basics: ${name}`, () => {
    const html = content(path);
    assert.match(readFileSync(path, 'utf8'), /<html lang="[a-z]{2}/, 'document language');
    assert.equal((html.match(/<h1\b/gi) ?? []).length, 1, 'exactly one h1');

    const levels = [...html.matchAll(/<h([1-6])\b/gi)].map(([, l]) => Number(l));
    levels.forEach((level, i) => {
      if (i > 0) assert.ok(level <= levels[i - 1] + 1, `heading h${levels[i - 1]} → h${level} skips a level`);
    });

    for (const [img] of html.matchAll(/<img\b[^>]*>/gi)) {
      assert.ok(attr(img, 'alt') !== undefined, `img has alt: ${img}`);
    }
    for (const a of anchors(html)) {
      assert.ok(a.href, `anchor has href: ${a.open}`);
      assert.ok(a.label, `anchor has an accessible name: ${a.open}`);
      if (attr(a.open, 'target') === '_blank') {
        assert.match(attr(a.open, 'rel') ?? '', /noopener|noreferrer/, `new-tab link has rel=noopener: ${a.href}`);
      }
    }
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
    assert.equal(new Set(ids).size, ids.length, 'ids are unique');
  });
}
