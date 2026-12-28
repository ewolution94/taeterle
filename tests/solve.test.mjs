// The two solvers, against a case whose answer is known.

import test from 'node:test';
import assert from 'node:assert/strict';
import { sceneById } from '../shared/scenes.mjs';
import { countSolutions, deduce, difficultyOf, killerOf, openCells } from '../shared/solve.mjs';
import { everyClue, makeCase } from '../shared/generate.mjs';

const scene = sceneById('mirabeau');
const castSize = scene.cast.length;
// A legal placement with at least one of every kind of statement in it:
//   Delphine C1 Lobby · Pierre A4 Kitchen · Nadia D5 Library · Costa E6 Terrace
//   Esther F2 Bar · Ivo B3 Lobby · Thea G7 Terrace
const pos = [0 * 7 + 2, 3 * 7 + 0, 4 * 7 + 3, 5 * 7 + 4, 1 * 7 + 5, 2 * 7 + 1, 6 * 7 + 6];

test('nobody may stand on the furniture', () => {
  const open = new Set(openCells(scene));
  for (const o of scene.objects) assert.ok(!o.cells.some((c) => open.has(c)), `${o.en} is standable`);
  assert.equal(open.size, 7 * 7 - scene.objects.length);
});

test('all the true statements leave exactly one answer, and it is the right one', () => {
  const found = countSolutions(scene, castSize, everyClue(scene, castSize, pos), 3);
  assert.equal(found.count, 1);
  assert.deepEqual(found.first, pos);
});

test('statements that contradict each other have no answer', () => {
  const clues = [{ kind: 'row', who: 0, row: 0 }, { kind: 'row', who: 0, row: 1 }];
  assert.equal(countSolutions(scene, castSize, clues, 2).count, 0);
});

test('too few statements leave more than one answer', () => {
  assert.equal(countSolutions(scene, castSize, [{ kind: 'row', who: 0, row: 0 }], 2).count, 2);
});

test('the search gives up rather than running forever, and says so', () => {
  const wide = countSolutions(scene, castSize, [], 1000, 500);
  assert.equal(wide.exhausted, false, 'it should report that it stopped early');
  const narrow = countSolutions(scene, castSize, everyClue(scene, castSize, pos), 3);
  assert.equal(narrow.exhausted, true, 'a real case is finished, not given up on');
});

test('crossing squares off never crosses off the answer', () => {
  for (const seed of [11, 22, 33, 44]) {
    const kase = makeCase(scene, { seed });
    if (!kase) continue;
    const { domains } = deduce(scene, castSize, kase.clues);
    for (let p = 0; p < castSize; p++) {
      assert.ok(domains[p].includes(kase.solution[p]), `seed ${seed}: person ${p} lost their square`);
    }
  }
});

test('the difficulty is what crossing off alone can manage', () => {
  const all = everyClue(scene, castSize, pos);
  assert.equal(difficultyOf(scene, castSize, all), 'easy', 'with every statement it falls straight out');
  assert.equal(deduce(scene, castSize, all).solved, true);
});

test('the killer is the one left alone with the victim', () => {
  // Lobby: Delphine (0) and Ivo (5). Terrace: Costa (3) and Thea (6). Pierre (1), Nadia (2) and
  // Esther (4) each stood in a room of their own.
  assert.equal(killerOf(scene, pos, 0), 5, 'Ivo was the only one in the Lobby with Delphine');
  assert.equal(killerOf(scene, pos, 5), 0);
  assert.equal(killerOf(scene, pos, 3), 6, 'Thea was the only one on the Terrace with Costa');
  assert.equal(killerOf(scene, pos, 6), 3);
  // Nobody was with Pierre, so this placement is no case with him as the victim.
  assert.equal(killerOf(scene, pos, 1), -1);
});

test('nobody is their own killer', () => {
  for (let v = 0; v < castSize; v++) assert.notEqual(killerOf(scene, pos, v), v);
});
