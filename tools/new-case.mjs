// One new case for the island, in a worker of its own: tools/cases.mjs runs a few of these side by side.
// The seeds begin at the case's id, so a case comes out the same whichever others are made with it.

import { parentPort, workerData } from 'node:worker_threads';
import { sceneById, withCast } from '../shared/scenes.mjs';
import { checkCase, makeCase, moreFor } from '../shared/generate.mjs';

const { id, place, cast, difficulty, rule, from } = workerData;
const scene = withCast(sceneById(place), cast);

function make() {
  for (let seed = from; seed < from + 5000; seed++) {
    const kase = makeCase(scene, { seed, difficulty, attempts: 60, rule });
    const more = kase && moreFor(scene, kase);
    if (more && checkCase(scene, { ...kase, more }).length === 0) return { ...kase, more };
  }
  throw new Error(`${id}: ran out of seeds`);
}

parentPort.postMessage(make());
