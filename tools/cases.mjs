// Builds the shelf: `node tools/cases.mjs` writes public/cases.json.
//
// Every case is generated from a seed, so running this again gives the same shelf — a change to
// the file is a change somebody made on purpose, not the generator wandering. Each case is
// checked here as well as in CI, so a broken one never gets written in the first place.

import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scenes } from '../shared/scenes.mjs';
import { checkCase, makeCase } from '../shared/generate.mjs';
import { ORDER } from '../shared/shelf.mjs';

/** How many of each difficulty, per scene. 8 scenes × 3 × 10 is eight months of days. */
const PER_LEVEL = Number(process.env.PER_LEVEL ?? 10);

const out = [];
const started = Date.now();
let searched = 0;

for (const scene of scenes) {
  for (const difficulty of ORDER) {
    let made = 0;
    // The seed space is walked in order, so the shelf is the same on every machine.
    for (let seed = scene.id.length * 1000 + ORDER.indexOf(difficulty) * 100; made < PER_LEVEL; seed++) {
      searched++;
      if (seed > 100000) throw new Error(`${scene.id}/${difficulty}: ran out of seeds at ${made}`);
      const kase = makeCase(scene, { seed, difficulty, attempts: 60 });
      if (!kase) continue;
      const problems = checkCase(scene, kase);
      if (problems.length) throw new Error(`${scene.id} seed ${seed}: ${problems.join('; ')}`);
      out.push({
        id: `${scene.id}-${difficulty[0]}${made + 1}`,
        scene: scene.id,
        difficulty,
        seed: kase.seed,
        victim: kase.victim,
        killer: kase.killer,
        solution: kase.solution,
        clues: kase.clues,
      });
      made++;
    }
  }
  process.stdout.write(`${scene.id} `);
}

const file = path.resolve(fileURLToPath(new URL('../public/cases.json', import.meta.url)));
const shelf = { version: 2, cases: out };
await writeFile(file, `${JSON.stringify(shelf)}\n`);
const bytes = JSON.stringify(shelf).length;
console.log(
  `\n${out.length} cases from ${searched} seeds in ${((Date.now() - started) / 1000).toFixed(1)} s · ` +
    `${(bytes / 1024).toFixed(0)} KB · public/cases.json`,
);
