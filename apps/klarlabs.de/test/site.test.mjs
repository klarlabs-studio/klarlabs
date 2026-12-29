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
  assert.ok(!text(studio).includes('Vorhut'), 'Vorhut is a product, not a Labs project');
});

test('Vorhut is a product in the Manage and operate stage', () => {
  const journey = section(home, 'journey');
  const operate = journey.slice(journey.indexOf('Manage and operate'));
  assert.ok(anchors(operate).some((a) => a.label.includes('Vorhut') && a.href === '/products/vorhut/'));
});

const page = (slug) => content(join(DIST, slug, 'index.html'));

test('Vee, Scout and Vorhut have overview pages stating their maturity', () => {
  for (const [slug, name, maturity] of [
    ['products/vee', 'Vee', 'Early · v0.1'],
    ['products/scout', 'Scout', 'Stable · v1'],
    ['products/vorhut', 'Vorhut', 'Design-partner pilot'],
  ]) {
    const html = page(slug);
    assert.equal(text(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? ''), name, `${slug} heading`);
    assert.ok(text(html).includes(maturity), `${slug} states "${maturity}"`);
  }
  const featured = section(home, 'products');
  for (const slug of ['vee', 'scout']) {
    assert.ok(anchors(featured).some((a) => a.href === `/products/${slug}/`), `featured ${slug} links its overview`);
  }
});

test('every page links the Impressum, the privacy policy and the contact address', () => {
  for (const path of pages()) {
    const footer = content(path).slice(content(path).lastIndexOf('<footer'));
    const hrefs = anchors(footer).map((a) => a.href);
    for (const href of ['/impressum/', '/privacy/', 'mailto:felix@felixgeelhaar.de']) {
      assert.ok(hrefs.includes(href), `${relative(DIST, path)} footer links ${href}`);
    }
  }
});

test('Impressum and privacy policy name the operator and mark what is missing', () => {
  for (const slug of ['impressum', 'privacy']) {
    const body = text(page(slug));
    for (const value of ['Felix Geelhaar', 'Oetztaler Straße 6A', '81373 München', 'felix@felixgeelhaar.de']) {
      assert.ok(body.includes(value), `${slug} contains ${value}`);
    }
    for (const [mark] of page(slug).matchAll(/<mark\b[^>]*data-owner-todo[^>]*>[\s\S]*?<\/mark>/gi)) {
      assert.match(text(mark), /to be provided by the owner/i, `${slug}: placeholder is labelled`);
    }
  }
  const impressum = text(page('impressum'));
  assert.ok(impressum.includes('MStV): Felix Geelhaar'), 'editorial responsibility is named');
  for (const absent of ['Register entry', 'VAT identification number', 'USt-IdNr']) {
    assert.ok(!impressum.includes(absent), `Impressum leaves out "${absent}": it does not apply`);
  }
  const privacy = text(page('privacy'));
  assert.ok(privacy.includes('Hetzner Online GmbH, Industriestr. 25'), 'privacy policy names the hosting provider');
  assert.ok(privacy.includes('Germany (Falkenstein) and Finland (Helsinki)'), 'privacy policy names both server locations');
  assert.ok(privacy.includes('Email provider: Hetzner Online GmbH, Germany'), 'privacy policy names the email provider');
  assert.ok(privacy.includes('kept for up to 14 days'), 'privacy policy states how long access logs are kept');
  assert.ok(privacy.includes('Data processing agreement: In place with Hetzner Online GmbH under Art. 28 GDPR since 6 December 2026'), 'privacy policy states the processing agreement');
  assert.ok(privacy.includes('logged with a shortened IP address'), 'privacy policy states that logged addresses are shortened');
  assert.ok(!privacy.includes('full IP address, the time'), 'privacy policy no longer says full addresses are logged');
});

test('no page loads resources from a third party', () => {
  for (const path of pages()) {
    const html = readFileSync(path, 'utf8');
    for (const [tag] of html.matchAll(/<(?:link|script|img|iframe)\b[^>]*>/gi)) {
      if (/^<link\b/i.test(tag) && !/rel="(?:stylesheet|preload|icon|preconnect|modulepreload)"/i.test(tag)) continue;
      const url = attr(tag, 'href') ?? attr(tag, 'src') ?? '';
      assert.ok(!/^(?:https?:)?\/\//.test(url), `${relative(DIST, path)} loads ${url}`);
    }
  }
});

test('footer links writing on this site', () => {
  const footer = home.slice(home.lastIndexOf('<footer'));
  assert.ok(anchors(footer).some((a) => a.href === '/writing/'), 'footer Writing link stays on klarlabs.de');
});

/** The service's own limits, so the form and the server cannot drift apart. */
const serviceLimits = (() => {
  const src = readFileSync(new URL('../../klarlabs-site-contact/submission.go', import.meta.url), 'utf8');
  const constant = (name) => Number(src.match(new RegExp(`\\b${name}\\s*=\\s*(\\d+)`))?.[1]);
  return { name: constant('maxName'), email: constant('maxEmail'), messageMin: constant('minMessage'), messageMax: constant('maxMessage') };
})();

test('the contact form works without JavaScript and matches the service', () => {
  const html = page('contact');
  const form = html.match(/<form\b[^>]*>[\s\S]*?<\/form>/i)?.[0];
  assert.ok(form, 'the contact page has a form in its HTML');
  const open = form.match(/<form\b[^>]*>/i)[0];
  assert.equal(attr(open, 'method'), 'post');
  assert.equal(attr(open, 'action'), '/contact/send');
  assert.match(form, /<button\b[^>]*type="submit"[^>]*>\s*Send message\s*<\/button>/i, 'a native submit button');
  assert.ok(!/<kl-button\b/i.test(form), 'no custom element is needed to submit');

  const control = (name) => form.match(new RegExp(`<(?:input|textarea)\\b[^>]*\\sname="${name}"[^>]*>`, 'i'))?.[0];
  const labelled = (tag) => new RegExp(`<label\\b[^>]*\\sfor="${attr(tag, 'id')}"`, 'i').test(form);
  for (const [name, max] of [['name', serviceLimits.name], ['email', serviceLimits.email], ['message', serviceLimits.messageMax]]) {
    const tag = control(name);
    assert.ok(tag, `a ${name} field`);
    assert.ok(labelled(tag), `the ${name} field has a label`);
    assert.match(tag, /\srequired\b/, `the ${name} field is required`);
    assert.equal(Number(attr(tag, 'maxlength')), max, `the ${name} field's maxlength matches the service`);
  }
  assert.equal(attr(control('email'), 'type'), 'email');
  assert.equal(Number(attr(control('message'), 'minlength')), serviceLimits.messageMin, 'the message minlength matches the service');

  const trap = form.match(/<div\b[^>]*aria-hidden="true"[^>]*>([\s\S]*?)<\/div>/i);
  assert.ok(trap, 'the honeypot is hidden from assistive technology');
  const honeypot = control('website');
  assert.ok(honeypot && trap[1].includes(honeypot), 'the honeypot field is inside the hidden container');
  assert.equal(attr(honeypot, 'tabindex'), '-1', 'the honeypot cannot be reached with the keyboard');
  assert.equal(attr(honeypot, 'autocomplete'), 'off', 'the browser does not fill in the honeypot');

  assert.ok(anchors(html).some((a) => a.href === 'mailto:felix@felixgeelhaar.de'), 'the page offers email too');
  assert.ok(anchors(html).some((a) => a.href === '/privacy/#contact-form'), 'the page links the privacy section');
  assert.ok(text(html).includes('See the privacy policy.'), 'the privacy link is set off by a space');
});

test('every contact result page exists and offers the email address', () => {
  for (const outcome of ['sent', 'invalid', 'limited', 'failed']) {
    const html = page(`contact/${outcome}`);
    assert.match(html, /<p\b[^>]*role="status"/, `${outcome}: the result is announced`);
    assert.ok(anchors(html).some((a) => a.href === 'mailto:felix@felixgeelhaar.de'), `${outcome}: offers email`);
  }
  assert.ok(anchors(page('contact/failed')).some((a) => a.href === '/contact/'), 'a failed message can be retried');
});

test('the Impressum and the privacy policy cover the contact form', () => {
  const impressum = page('impressum');
  assert.ok(anchors(impressum).some((a) => a.href === '/contact/'), 'the Impressum links the contact form');
  assert.ok(!/data-owner-todo/.test(impressum), 'the Impressum has no open owner fields');

  const privacy = page('privacy');
  assert.ok(!/data-owner-todo/.test(privacy), 'the privacy policy has no open owner fields');
  assert.ok(text(privacy).includes('Effective date 29 December 2026'), 'the privacy policy states its effective date');
  assert.match(privacy, /<h2\b[^>]*id="contact-form"/, 'the privacy policy has a contact form section');
  const body = text(privacy);
  for (const statement of [
    'we process your name, your email address and your message in order to answer you',
    'through our email provider, Hetzner Online GmbH, Germany, under the data processing agreement',
    'the website itself does not store it',
    "your IP address is held in the server's memory for up to one hour",
    'It is not written to disk or logged',
  ]) {
    assert.ok(body.includes(statement), `privacy policy states: ${statement}`);
  }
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

test('RollOps product page uses its brand mark and favicon', () => {
  const page = content(join(DIST, 'products/rollops/index.html'));
  const icon = (html) =>
    [...html.matchAll(/<link\b[^>]*>/gi)].map(([tag]) => tag).find((tag) => attr(tag, 'rel') === 'icon');
  assert.match(page, /<img\b[^>]*src="\/logos\/rollops-mark\.svg"[^>]*alt="RollOps logo"/);
  assert.equal(attr(icon(page) ?? '', 'href'), '/logos/rollops-favicon.svg');
  assert.equal(attr(icon(home) ?? '', 'href'), '/favicon.svg');
  for (const asset of ['rollops-mark.svg', 'rollops-favicon.svg']) {
    assert.match(readFileSync(join(DIST, 'logos', asset), 'utf8'), /<svg\b/);
  }
});

test('factory opener defines the system and reveals only the first station', () => {
  const path = join(DIST, 'writing', 'building-a-software-factory', 'index.html');
  const html = content(path);
  assert.match(text(html), /What is a software factory\?/);
  const body = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1];
  assert.ok(body, 'article body');
  const copy = text(body);
  assert.match(copy, /A software factory is a system that turns an idea/);
  assert.match(copy, /the security scanner that understands your AI app/);
  assert.match(copy, /I see the factory as a place to experiment/);
  const products = anchors(body).map((a) => a.href).filter((href) => /github\.com|klarlabs\.de|^\/products\//.test(href));
  assert.deepEqual(products, ['/products/nox/', 'https://github.com/Nox-HQ/nox'], 'the article links only the station it reveals');
  assert.ok(anchors(body).some((a) => a.href === 'https://www.nber.org/papers/w35275'));

  // The whole map stands in the article, on every screen: no crop, no link to an image instead.
  const src = '/writing/factory/Klarlabs-Factory-Reveal-01.png';
  const figure = body.match(/<figure\b[^>]*class="[^"]*\bwide\b[^"]*"[^>]*>([\s\S]*?)<\/figure>/i)?.[1];
  assert.ok(figure, 'the map uses the wide figure');
  const [map] = figure.match(/<img\b[^>]*>/i);
  assert.equal(attr(map, 'src'), src);
  assert.match(attr(map, 'alt'), /Nox/);
  assert.match(attr(map, 'alt'), /sealed/);
  assert.ok(figure.indexOf(map) < figure.indexOf('<details'), 'the map is visible without opening anything');
  assert.doesNotMatch(body, /<source\b/i, 'phones get the same map');
  assert.ok(!anchors(body).some((a) => a.href.endsWith('.png')), 'nobody has to leave the article to see the map');
  assert.match(body.trim(), /<\/figure>$/i, 'the map closes the article');
  assert.deepEqual(readdirSync(join(DIST, 'writing/factory')).sort(), ['Klarlabs-Factory-Reveal-01.png'], 'only the image of this article is public');

  for (const slug of ['the-check-that-said-no', 'where-ai-coding-tokens-actually-go', 'the-tool-was-guessing', 'the-drift-nobody-checks-for', 'one-belief-one-trust', 'is-the-brain-healthy', 'from-store-to-brain', 'meet-mnemos']) {
    const historic = content(join(DIST, 'writing', slug, 'index.html'));
    assert.ok(anchors(historic).some((a) => a.href === '/writing/building-a-software-factory/'), `related article link from ${slug}`);
  }
});

test('the Nox page explains Nox in its own words and leads to the source', () => {
  const html = page('products/nox');
  const body = text(html);
  assert.ok(body.includes('The security scanner that understands your AI app.'), 'its own headline');
  const buttons = [...html.matchAll(/<kl-button\b[^>]*>/gi)].map(([tag]) => attr(tag, 'href'));
  assert.ok(buttons.includes('https://github.com/Nox-HQ/nox'), 'a GitHub button');
  const links = anchors(html).map((a) => a.href);
  for (const href of ['https://github.com/Nox-HQ/nox', 'https://github.com/Nox-HQ/nox/releases', 'https://nox-hq.dev', 'https://nox-hq.dev/plugins', '/products/nox-intelligence/', '/writing/building-a-software-factory/']) {
    assert.ok(links.includes(href), `links ${href}`);
  }
  assert.match(html, /<img\b[^>]*src="\/logos\/nox\.webp"/, 'the official logo');
  const codes = [...html.matchAll(/<code\b[^>]*>([^<]*)<\/code>/gi)].map((m) => m[1]);
  for (const command of ['brew install --cask felixgeelhaar/tap/nox', 'nox scan .', 'nox scan . --offline']) {
    assert.ok(codes.includes(command), `shows ${command}`);
  }
  for (const label of ['What leaves your machine', 'Off by default', 'pieces of code']) {
    assert.ok(html.includes(label), `states: ${label}`);
  }
});
