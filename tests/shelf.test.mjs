// The shelf as it is shipped, what comes next on it and what is open.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ORDER, isUnlocked, nextAfter } from '../shared/shelf.mjs';
import { checkCase } from '../shared/generate.mjs';
import { CROWD } from '../shared/island.mjs';
import { islandScenes, isLarge, sceneById, sceneOf, scenes } from '../shared/scenes.mjs';

const island = JSON.parse(readFileSync(new URL('../public/island.json', import.meta.url), 'utf8'));
const shelf = JSON.parse(readFileSync(new URL('../public/cases.json', import.meta.url), 'utf8'));

test('the shelf is full, and every case points at a scene that exists', () => {
  assert.ok(shelf.cases.length >= 100, `only ${shelf.cases.length} cases`);
  for (const kase of shelf.cases) {
    const scene = sceneById(kase.scene);
    assert.ok(scene, `${kase.id}: no scene "${kase.scene}"`);
    assert.ok(ORDER.includes(kase.difficulty), `${kase.id}: "${kase.difficulty}"`);
    assert.equal(kase.solution.length, scene.cast.length, kase.id);
    assert.ok(kase.clues.length > 0, kase.id);
  }
  assert.equal(new Set(shelf.cases.map((k) => k.id)).size, shelf.cases.length, 'two cases share an id');
});

test('every scene and every difficulty is on the shelf', () => {
  for (const kase of shelf.cases) assert.ok(kase.scene);
  const pairs = new Set(shelf.cases.map((k) => `${k.scene}/${k.difficulty}`));
  for (const difficulty of ORDER) {
    const scenesWith = [...pairs].filter((p) => p.endsWith(`/${difficulty}`));
    assert.ok(scenesWith.length >= 6, `only ${scenesWith.length} scenes have a ${difficulty} case`);
  }
});

test('after a solved case comes the building’s next, then the next building', () => {
  const by = (id) => shelf.cases.find((k) => k.id === id);
  const all = shelf.cases.map((k) => k.id);
  const here = all.filter((id) => id.startsWith('mirabeau-'));
  const solved = ['mirabeau-e2'];
  assert.equal(nextAfter(shelf, by('mirabeau-e2'), solved).id, 'mirabeau-e3');
  assert.equal(nextAfter(shelf, by('mirabeau-e10'), ['mirabeau-e10']).id, 'mirabeau-m1', 'on to the next difficulty');
  assert.equal(nextAfter(shelf, by('mirabeau-h10'), ['mirabeau-h10']).id, 'mirabeau-e1', 'back to one that was skipped');
  assert.equal(nextAfter(shelf, by('mirabeau-e2'), here).id, 'abendrot-e1', 'the building is done');
  assert.equal(nextAfter(shelf, by('mirabeau-e2'), all), null, 'everything is done');
});

test('the large cases are there', () => {
  assert.equal(shelf.cases.filter((k) => isLarge(sceneById(k.scene))).length, 30 * scenes.filter(isLarge).length);
});

test('each difficulty of a building opens one case at a time', () => {
  const open = (solved) => shelf.cases.filter((k) => isUnlocked(shelf, k, solved)).map((k) => k.id);
  const first = scenes.flatMap((s) => ORDER.map((d) => `${s.id}-${d[0]}1`));
  assert.deepEqual(open([]).sort(), first.toSorted(), 'the first of each, everywhere');
  assert.deepEqual(open(['mirabeau-e1']).filter((id) => !first.includes(id)), ['mirabeau-e2']);
  assert.deepEqual(open(['mirabeau-h1', 'mirabeau-h2']).filter((id) => !first.includes(id)), ['mirabeau-h2', 'mirabeau-h3']);
});

test('played by what comes next, everything opens in time and is solved in the end', () => {
  const solved = [];
  let kase = shelf.cases[0];
  while (kase) {
    assert.ok(isUnlocked(shelf, kase, solved), `${kase.id} is still shut`);
    solved.push(kase.id);
    kase = nextAfter(shelf, kase, solved);
  }
  assert.equal(solved.length, shelf.cases.length);
});

test('after the last case of an ordinary building comes an ordinary one, after a large one a large one', () => {
  const last = (id) => shelf.cases.filter((k) => k.scene === id);
  const ordinary = scenes.filter((s) => !isLarge(s)).at(-1).id;
  const [one, two] = scenes.filter(isLarge).map((s) => s.id);
  const after = (id, more = []) => nextAfter(shelf, last(id)[0], last(id).concat(more).map((k) => k.id))?.scene;
  assert.ok(!isLarge(sceneById(after(ordinary))));
  assert.equal(after(one), two);
  assert.equal(after(two), one);
  // With every ordinary case solved, the large ones are what's left.
  assert.equal(after(ordinary, shelf.cases.filter((k) => !isLarge(sceneById(k.scene)))), one);
});

test('the island’s cases: sound, each with its own people, about half with a rule about everybody', () => {
  assert.equal(new Set(island.cases.map((k) => k.id)).size, island.cases.length);
  assert.deepEqual([...new Set(island.cases.map((k) => k.scene))], islandScenes.map((s) => s.id));
  for (const kase of island.cases) {
    const scene = sceneOf(kase);
    assert.equal(kase.cast.length, scene.n, kase.id);
    assert.equal(new Set(kase.cast).size, scene.n, `${kase.id}: somebody is there twice`);
    assert.ok(kase.cast.every((key) => CROWD[key]), kase.id);
    for (const key of scene.regulars) assert.ok(kase.cast.includes(key), `${kase.id}: ${key} belongs there`);
    assert.deepEqual(checkCase(scene, kase), [], kase.id);
  }
  const ruled = island.cases.filter((k) => k.rules).length / island.cases.length;
  assert.ok(ruled >= 0.4 && ruled <= 0.7, `${ruled}`);
  assert.equal(new Set(island.cases.map((k) => [...k.cast].sort().join())).size, island.cases.length, 'the same people twice');
});

test('no case leads across the water', () => {
  const both = { cases: shelf.cases.concat(island.cases) };
  const town = shelf.cases.map((k) => k.id);
  const isle = island.cases.map((k) => k.id);
  assert.equal(nextAfter(both, shelf.cases[0], town), null, 'the town is done');
  assert.equal(nextAfter(both, island.cases[0], isle), null, 'the island is done');
  assert.equal(nextAfter(both, island.cases[0], [isle[0]]).scene, island.cases[0].scene);
});
