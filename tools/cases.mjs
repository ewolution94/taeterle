// Fills the shelf: `npm run cases` writes public/cases.json.
//
// The shelf is mended, not made again. A case that still passes `checkCase` keeps its place and its
// id, because somebody may have it open or have solved it; one a change to its building broke is reworded
// round its old answer if that can be done (`mend`); one that's past that is replaced under the
// same id by a case from a seed not used yet, and gets the shelf's new version as its `rev`, so the
// app knows an old plan of it belongs to a puzzle that's gone. With nothing to mend, nothing changes.
//
// `SEATS=1` also rewords sound cases from before there were seats (`useSeats`): the answer stays, and so
// do the plans on it. Every case leaves here with the statements for placing the victim too (`more`).

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scenes } from '../shared/scenes.mjs';
import { checkCase, makeCase, mend, moreFor, useSeats } from '../shared/generate.mjs';
import { ORDER } from '../shared/shelf.mjs';

/** How many of each difficulty, per scene. */
const PER_LEVEL = Number(process.env.PER_LEVEL ?? 10);

const file = path.resolve(fileURLToPath(new URL('../public/cases.json', import.meta.url)));
const old = JSON.parse(await readFile(file, 'utf8').catch(() => '{"version":0,"cases":[]}'));
const before = new Map(old.cases.map((k) => [k.id, k]));
const version = old.version + 1;

const out = [];
const started = Date.now();
let replaced = 0;
let reworded = 0;

for (const scene of scenes) {
  const mine = old.cases.filter((k) => k.scene === scene.id);
  const good = new Map();
  for (const k of mine) {
    const sound = (kase) => kase && checkCase(scene, kase).length === 0;
    const { more, ...plain } = k;
    const kase = mend(scene, plain) ?? (sound(plain) ? plain : null);
    if (sound(kase)) good.set(k.id, kase === plain && sound(k) ? k : kase);
  }
  // The same arrangement twice in one building would be the same case with other words.
  const seen = new Set(mine.map((k) => k.solution.join()));
  let seed = Math.max(scene.id.length * 1000, ...mine.map((k) => k.seed + 1));
  const last = seed + 5000;
  for (const difficulty of ORDER) {
    for (let i = 1; i <= PER_LEVEL; i++) {
      const id = `${scene.id}-${difficulty[0]}${i}`;
      if (good.has(id)) {
        const was = good.get(id);
        const kase = process.env.SEATS ? useSeats(scene, was) : was;
        if (kase !== was || !kase.more) {
          if (kase.clues !== before.get(id).clues) console.log(`${id}: other statements`);
          const more = moreFor(scene, kase);
          if (!more) throw new Error(`${id}: no statements to place the victim by`);
          out.push({ ...kase, more });
          reworded++;
        } else out.push(was);
        continue;
      }
      let kase = null;
      while (!kase) {
        if (seed > last) throw new Error(`${id}: ran out of seeds`);
        kase = makeCase(scene, { seed: seed++, difficulty, attempts: 60 });
        if (kase && seen.has(kase.solution.join())) kase = null;
        const more = kase && moreFor(scene, kase);
        kase = more ? { ...kase, more } : null;
      }
      const problems = checkCase(scene, kase);
      if (problems.length) throw new Error(`${id} seed ${kase.seed}: ${problems.join('; ')}`);
      console.log(`${id}: a new case`);
      seen.add(kase.solution.join());
      const { victim, killer, solution, clues, more } = kase;
      out.push({
        id,
        ...(before.has(id) ? { rev: version } : {}),
        scene: scene.id,
        difficulty,
        seed: kase.seed,
        victim,
        killer,
        solution,
        clues,
        more,
      });
      replaced++;
    }
  }
}

if (replaced === 0 && reworded === 0 && out.length === old.cases.length) {
  console.log(`${out.length} cases, all of them sound: nothing to replace.`);
} else {
  await writeFile(file, `${JSON.stringify({ version: replaced ? version : old.version, cases: out })}\n`);
  console.log(
    `${out.length} cases, ${replaced} of them new, ${reworded} reworded, ` +
      `in ${((Date.now() - started) / 1000).toFixed(1)} s · public/cases.json`,
  );
}
