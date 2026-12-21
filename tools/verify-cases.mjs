// The gate CI runs: every case on the shelf is re-solved from its statements alone.
//
// A case with no answer, or with two, is a case a person cannot solve — which is the one bug in
// this app that can't be lived with. So it fails the build, and no such image is ever published.

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sceneById } from '../shared/scenes.mjs';
import { checkCase } from '../shared/generate.mjs';
import { caseOfTheDay } from '../shared/shelf.mjs';

const file = path.resolve(fileURLToPath(new URL('../public/cases.json', import.meta.url)));
const shelf = JSON.parse(await readFile(file, 'utf8'));
const started = Date.now();
let bad = 0;

for (const kase of shelf.cases) {
  const scene = sceneById(kase.scene);
  if (!scene) {
    console.error(`${kase.id}: no scene "${kase.scene}"`);
    bad++;
    continue;
  }
  for (const problem of checkCase(scene, kase)) {
    console.error(`${kase.id}: ${problem}`);
    bad++;
  }
}

// The shelf has to be able to answer "what is today's case?" for a good while yet.
const seen = new Set();
for (let d = 0; d < 365; d++) {
  const date = new Date();
  date.setDate(date.getDate() + d);
  const kase = caseOfTheDay(shelf, date);
  if (!kase) {
    console.error(`no case of the day in ${d} days`);
    bad++;
    break;
  }
  seen.add(kase.id);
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
  `${shelf.cases.length} cases, every one with exactly one answer ` +
    `(${seen.size} different ones over the next year, ${((Date.now() - started) / 1000).toFixed(1)} s).`,
);
