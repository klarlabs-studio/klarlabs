// A temporary, explicit regression check for the scoped SVGO dependency migration.
// Compare the native CJS and ESM entry points and byte output for the fixed
// cases. The Golden bytes came from the exact e62d71e locked SVGO 4.1.0 tree.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { realpathSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const astro = realpathSync(resolve('apps/klarlabs.de/node_modules/astro'));
const astroRequire = createRequire(join(astro, 'package.json'));
const cjsPath = astroRequire.resolve('svgo');
let svgoDir = dirname(cjsPath);
while (!existsSync(join(svgoDir, 'package.json'))) {
  const parent = dirname(svgoDir);
  assert.notEqual(parent, svgoDir, 'SVGO package root unavailable');
  svgoDir = parent;
}
const manifest = JSON.parse(readFileSync(join(svgoDir, 'package.json'), 'utf8'));
assert.equal(manifest.name, 'svgo');
assert.equal(manifest.version, '4.1.0', 'revisit this compatibility fixture when upstream ships a fix');
const cjs = astroRequire('svgo');
const esm = await import(pathToFileURL(resolve(svgoDir, manifest.exports['.'].import)).href);
const options = { plugins: [{ name: 'inlineStyles', params: { onlyMatchedOnce: false, removeMatchedSelectors: true } }] };
const examples = [
  ['attribute selector', '<svg xmlns="http://www.w3.org/2000/svg"><style>rect[data-tone="alert"]{fill:#f00}</style><rect data-tone="alert" width="2" height="3"/><rect data-tone="ok" width="4" height="5"/></svg>'],
  ['negation and nth-child', '<svg xmlns="http://www.w3.org/2000/svg"><style>g&gt;rect:not(.skip):nth-child(2){stroke:#00f}</style><g><rect class="skip" width="1" height="1"/><rect width="2" height="2"/><rect width="3" height="3"/></g></svg>'],
  ['stylesheet and inline specificity', '<svg xmlns="http://www.w3.org/2000/svg"><style>.accent{fill:red;stroke:black}</style><rect class="accent" style="fill:blue" width="2" height="3"/></svg>'],
  ['grouped and descendant selectors', '<svg xmlns="http://www.w3.org/2000/svg"><style>#a,g .nested{opacity:.5}</style><rect id="a" width="2" height="3"/><g><circle class="nested" r="1"/></g><circle r="2"/></svg>']
];
const results = examples.map(([name, svg]) => {
  const cjsResult = cjs.optimize(svg, options).data;
  const esmResult = esm.optimize(svg, options).data;
  assert.equal(esmResult, cjsResult, name + ': CJS/ESM parity');
  return [name, cjsResult];
});
if (process.argv.includes('--record-baseline')) {
  // Called ONCE against the unmodified locked baseline, never by CI.
  process.stdout.write(JSON.stringify(results, null, 2) + '\n');
} else {
  const expected = JSON.parse(readFileSync(new URL('./svgo-compat-golden.json', import.meta.url), 'utf8'));
  assert.deepEqual(results, expected, 'selector output differs from original locked dependency tree');
  console.log('SVGO selector fixtures: 4 passed in CommonJS and ESM, byte-identical to baseline');
}
