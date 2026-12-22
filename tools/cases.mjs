// Fills the shelf: `npm run cases` writes public/cases.json.
//
// The shelf is mended, not made again. A case that still passes `checkCase` keeps its place and its
// id, because somebody may have it open or have solved it; one that doesn't is replaced under the
// same id by a case from a seed not used yet, and gets the shelf's new version as its `rev`, so the
// app knows an old plan of it belongs to a puzzle that's gone. With nothing to mend, nothing changes.

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isLarge, scenes } from '../shared/scenes.mjs';
import { checkCase, makeCase } from '../shared/generate.mjs';
import { ORDER } from '../shared/shelf.mjs';

/** How many of each difficulty, per scene. The eight that take turns as the case of the day
 * are 240 cases, eight months of days. */
const PER_LEVEL = Number(process.env.PER_LEVEL ?? 10);

const file = path.resolve(fileURLToPath(new URL('../public/cases.json', import.meta.url)));
const old = JSON.parse(await readFile(file, 'utf8').catch(() => '{"version":0,"cases":[]}'));
const before = new Map(old.cases.map((k) => [k.id, k]));
const version = old.version + 1;

const out = [];
const started = Date.now();
let replaced = 0;

for (const scene of scenes) {
  const mine = old.cases.filter((k) => k.scene === scene.id);
  const good = new Set(mine.filter((k) => checkCase(scene, k).length === 0).map((k) => k.id));
  // The same arrangement twice in one building would be the same case with other words.
  const seen = new Set(mine.map((k) => k.solution.join()));
  let seed = Math.max(scene.id.length * 1000, ...mine.map((k) => k.seed + 1));
  const last = seed + 5000;
  for (const difficulty of ORDER) {
    for (let i = 1; i <= PER_LEVEL; i++) {
      const id = `${scene.id}-${difficulty[0]}${i}`;
      if (good.has(id)) {
        out.push(before.get(id));
        continue;
      }
      let kase = null;
      while (!kase) {
        if (seed > last) throw new Error(`${id}: ran out of seeds`);
        kase = makeCase(scene, { seed: seed++, difficulty, attempts: 60 });
        if (kase && seen.has(kase.solution.join())) kase = null;
      }
      const problems = checkCase(scene, kase);
      if (problems.length) throw new Error(`${id} seed ${kase.seed}: ${problems.join('; ')}`);
      seen.add(kase.solution.join());
      const { victim, killer, solution, clues } = kase;
      out.push({
        id,
        ...(before.has(id) ? { rev: version } : {}),
        // The case of the day has to be good on any phone.
        ...(isLarge(scene) ? { daily: false } : {}),
        scene: scene.id,
        difficulty,
        seed: kase.seed,
        victim,
        killer,
        solution,
        clues,
      });
      replaced++;
    }
  }
}

if (replaced === 0 && out.length === old.cases.length) {
  console.log(`${out.length} cases, all of them sound: nothing to replace.`);
} else {
  await writeFile(file, `${JSON.stringify({ version, cases: out })}\n`);
  console.log(
    `${out.length} cases, ${replaced} of them new, ${out.length - replaced} kept, ` +
      `in ${((Date.now() - started) / 1000).toFixed(1)} s · public/cases.json`,
  );
}
