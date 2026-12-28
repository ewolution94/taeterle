// One new case for the island, in a worker of its own: tools/cases.mjs runs a few of these side by side.
// The seeds begin at the case's id, so it hardly matters which others are made with it.

import { parentPort, workerData } from 'node:worker_threads';
import { sceneById, withCast } from '../shared/scenes.mjs';
import { checkCase, makeCase, moreFor } from '../shared/generate.mjs';

const { id, place, cast, difficulty, rule, from, seen } = workerData;
const scene = withCast(sceneById(place), cast);

/** Some rules hardly go with some places (every stool taken, in a bar for six): then another one gets its turn, and in the end none. */
const PATIENCE = 10_000;
const rules = rule ? [...new Set([rule, 'empty', 'each', 'free', 'most', 'paired', null])] : [null];

function make() {
  let seed = from;
  for (let round = 0; round < 20; round++) {
    for (const one of rules) {
      const until = Date.now() + PATIENCE;
      while (Date.now() < until) {
        const kase = makeCase(scene, { seed: seed++, difficulty, attempts: 60, rule: one });
        if (kase && seen.includes(kase.solution.join())) continue;
        const more = kase && moreFor(scene, kase);
        if (more && checkCase(scene, { ...kase, more }).length === 0) return { ...kase, more };
      }
    }
  }
  throw new Error(`${id}: no such case`);
}

parentPort.postMessage(make());
