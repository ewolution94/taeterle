// Fills the shelves: `npm run cases` writes public/cases.json (the town) and public/island.json (season 2).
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
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import { CROWD } from '../shared/island.mjs';
import { islandScenes, scenes, withCast } from '../shared/scenes.mjs';
import { checkCase, makeCase, mend, moreFor, mulberry32, useSeats } from '../shared/generate.mjs';
import { ORDER } from '../shared/shelf.mjs';

/**
 * The rule about everybody each of the island's cases has, by its number: half of them have one, never the first.
 */
const ISLAND_RULES = {
  easy: [null, 'free', 'taken', null, 'each', null, 'most', null, 'free', null],
  medium: [null, 'most', 'each', null, 'taken', null, 'paired', null, 'free', null],
  hard: [null, 'empty', 'paired', null, 'each', null, 'most', null, 'taken', null],
};

/** The same number for the same id, every time. */
const numberOf = (id) => [...id].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

/** The island's new cases, side by side, no arrangement twice (`seen`): an easy one for eight people can take a quarter of a minute. */
async function makeAll(wanted, seen) {
  const queue = wanted.slice();
  const made = new Map();
  const work = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const kase = await new Promise((resolve, reject) => {
        const worker = new Worker(new URL('./new-case.mjs', import.meta.url), { workerData: { ...next, seen: [...seen] } });
        worker.once('message', resolve).once('error', reject);
      });
      // Another one may have come up with it meanwhile.
      const key = kase.solution.join();
      if (seen.has(key)) {
        queue.push({ ...next, from: kase.seed + 1 });
        continue;
      }
      seen.add(key);
      made.set(next.id, kase);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(8, availableParallelism() - 2)) }, work));
  return made;
}

/** Who is there: whoever belongs to the place and as many of the crowd as it takes, no two with the same initial, in no order. */
function castFor(scene, id) {
  if (!scene.season) return null;
  const rnd = mulberry32(numberOf(id));
  const mixed = (list) => list.map((key) => [rnd(), key]).sort((a, b) => a[0] - b[0]).map(([, key]) => key);
  const cast = [...scene.regulars];
  for (const key of mixed(Object.keys(CROWD))) if (cast.length < scene.n && !cast.some((one) => one[0] === key[0])) cast.push(key);
  return mixed(cast);
}

await fill('cases.json', scenes, () => Array(Number(process.env.PER_LEVEL ?? 10)).fill(null));
await fill('island.json', islandScenes, (difficulty) => ISLAND_RULES[difficulty]);

async function fill(name, scenes, rulesFor) {
  const file = path.resolve(fileURLToPath(new URL(`../public/${name}`, import.meta.url)));
  const old = JSON.parse(await readFile(file, 'utf8').catch(() => '{"version":0,"cases":[]}'));
  const before = new Map(old.cases.map((k) => [k.id, k]));
  const version = old.version + 1;

  const out = [];
  const started = Date.now();
  let replaced = 0;
  let reworded = 0;

  for (const place of scenes) {
    const mine = old.cases.filter((k) => k.scene === place.id);
    const good = new Map();
    for (const k of mine) {
      const scene = withCast(place, k.cast);
      const sound = (kase) => kase && checkCase(scene, kase).length === 0;
      const { more, ...plain } = k;
      // An island case keeps statements it could do without (`soften`): mending would take them for needless.
      const kase = place.season && sound(plain) ? plain : (mend(scene, plain) ?? (sound(plain) ? plain : null));
      if (sound(kase)) good.set(k.id, kase === plain && sound(k) ? k : kase);
    }
    // The same arrangement twice in one building would be the same case with other words.
    const seen = new Set(mine.map((k) => k.solution.join()));
    let seed = Math.max(place.id.length * 1000, ...mine.map((k) => k.seed + 1));
    const last = seed + 5000;
    const wanted = ORDER.flatMap((difficulty) =>
      rulesFor(difficulty).map((rule, at) => {
        const id = `${place.id}-${difficulty[0]}${at + 1}`;
        return { id, place: place.id, cast: castFor(place, id), difficulty, rule, from: numberOf(id) % 1e6 };
      }),
    );
    const fresh = place.season ? await makeAll(wanted.filter(({ id }) => !good.has(id)), seen) : new Map();
    for (const difficulty of ORDER) {
      for (const [at, rule] of rulesFor(difficulty).entries()) {
        const id = `${place.id}-${difficulty[0]}${at + 1}`;
        const cast = good.get(id)?.cast ?? castFor(place, id);
        const scene = withCast(place, cast);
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
        let kase = fresh.get(id) ?? null;
        while (!kase) {
          if (seed > last) throw new Error(`${id}: ran out of seeds`);
          kase = makeCase(scene, { seed: seed++, difficulty, attempts: 60, rule });
          if (kase && seen.has(kase.solution.join())) kase = null;
          const more = kase && moreFor(scene, kase);
          kase = more ? { ...kase, more } : null;
        }
        const problems = checkCase(scene, kase);
        if (problems.length) throw new Error(`${id} seed ${kase.seed}: ${problems.join('; ')}`);
        console.log(`${id}: a new case`);
        seen.add(kase.solution.join());
        const { victim, killer, solution, clues, rules, more } = kase;
        out.push({
          id,
          ...(before.has(id) ? { rev: version } : {}),
          scene: place.id,
          ...(cast && { cast }),
          difficulty,
          seed: kase.seed,
          victim,
          killer,
          solution,
          clues,
          ...(rules && { rules }),
          more,
        });
        replaced++;
      }
    }
    // Making the island takes a while: what's done is kept, whatever happens to the rest.
    if (place.season && replaced + reworded > 0) {
      const rest = old.cases.filter((k) => !out.some((done) => done.id === k.id));
      await writeFile(file, `${JSON.stringify({ version: old.version, cases: out.concat(rest) })}\n`);
      console.log(`${place.id}: ${((Date.now() - started) / 1000).toFixed(0)} s`);
    }
  }

  if (replaced === 0 && reworded === 0 && out.length === old.cases.length) {
    console.log(`${out.length} cases in ${name}, all of them sound: nothing to replace.`);
  } else {
    await writeFile(file, `${JSON.stringify({ version: replaced ? version : old.version, cases: out })}\n`);
    console.log(
      `${out.length} cases, ${replaced} of them new, ${reworded} reworded, ` +
        `in ${((Date.now() - started) / 1000).toFixed(1)} s · public/${name}`,
    );
  }
}
