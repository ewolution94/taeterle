// The gate CI runs: every case on the shelf is re-solved from its statements alone.
//
// A case with no answer, or with two, is a case a person cannot solve — which is the one bug in
// this app that can't be lived with. So it fails the build, and no such image is ever published.

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sceneOf, sceneById } from '../shared/scenes.mjs';
import { checkCase } from '../shared/generate.mjs';

const read = async (name) => JSON.parse(await readFile(path.resolve(fileURLToPath(new URL(`../public/${name}`, import.meta.url))), 'utf8')).cases;
const shelf = { cases: [...(await read('cases.json')), ...(await read('island.json'))] };
const started = Date.now();
let bad = 0;

for (const kase of shelf.cases) {
  if (!sceneById(kase.scene)) {
    console.error(`${kase.id}: no scene "${kase.scene}"`);
    bad++;
    continue;
  }
  const scene = sceneOf(kase);
  if (!kase.more) {
    console.error(`${kase.id}: no statements for placing the victim`);
    bad++;
  }
  for (const problem of checkCase(scene, kase)) {
    console.error(`${kase.id}: ${problem}`);
    bad++;
  }
}

const ids = new Set(shelf.cases.map((k) => k.id));
if (ids.size !== shelf.cases.length) {
  console.error('two cases share an id');
  bad++;
}

if (bad) {
  console.error(`\n${bad} problem${bad === 1 ? '' : 's'} on the shelf.`);
  process.exit(1);
}
console.log(
  `${shelf.cases.length} cases, every one with exactly one answer, the victim given or not ` +
    `(${((Date.now() - started) / 1000).toFixed(1)} s).`,
);
