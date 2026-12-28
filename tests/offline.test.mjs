// The offline shell can only play what it has stored, and it finds its files by reading the page's HTML.
// Whatever the app fetches once it runs has to be on the worker's own list.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);

test('everything the app fetches while it runs is stored on the first visit', async () => {
  const worker = await readFile(new URL('public/sw.js', root), 'utf8');
  const listed = [...worker.match(/const DATA = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const fetched = new Set();
  for (const file of await readdir(new URL('src/', root), { recursive: true })) {
    if (!/\.(ts|svelte)$/.test(file)) continue;
    for (const m of (await readFile(new URL(`src/${file}`, root), 'utf8')).matchAll(/fetch\('(\/(?!api\/)[^']+)'/g)) fetched.add(m[1]);
  }
  assert.ok(fetched.has('/cases.json'));
  for (const path of fetched) assert.ok(listed.includes(path), `${path} isn't in the worker's DATA`);
});
