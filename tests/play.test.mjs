import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { sceneById, scenes } from '../shared/scenes.mjs';
import { KINDS, clueShort } from '../shared/clues.mjs';
import { canStandAt, clueState, planFits, samePlan, squaresFor, untouched, clashes, drawOver, strokeCells } from '../shared/play.mjs';
import { emblemRanges } from '../vendor/ewo/elements/emblem-core.js';

const { cases } = JSON.parse(await readFile(new URL('../public/cases.json', import.meta.url), 'utf8'));

test('the lit squares never hide the right one, however far along the plan is', () => {
  for (const kase of cases) {
    const scene = sceneById(kase.scene);
    const at = kase.solution.map((c, p) => (p === kase.victim ? c : -1));
    for (let who = 0; who < at.length; who++) {
      if (who === kase.victim) continue;
      assert.ok(squaresFor(scene, kase.clues, at, who).has(kase.solution[who]), `${kase.id}: ${who}`);
      at[who] = kase.solution[who];
    }
    for (const clue of kase.clues) assert.equal(clueState(clue, scene, at), 'holds', kase.id);
  }
});

test('nobody stands on furniture or shares a row or a column', () => {
  const scene = sceneById('mirabeau');
  const at = [0, -1, -1, -1, -1, -1, -1];
  assert.equal(canStandAt(scene, at, 1, 3), false, 'same row');
  assert.equal(canStandAt(scene, at, 1, 14), false, 'same column');
  assert.equal(canStandAt(scene, at, 1, 8), false, 'the piano');
  assert.equal(canStandAt(scene, at, 1, 9), true);
  assert.equal(canStandAt(scene, at, 0, 1), true, 'somebody never blocks themself');
});

test('a statement about somebody not placed yet is open, not broken', () => {
  const scene = sceneById('mirabeau');
  const clue = { kind: 'ns', who: 0, other: 1, d: -2 };
  const at = [0, -1, -1, -1, -1, -1, -1];
  assert.equal(clueState(clue, scene, at), 'open');
  assert.equal(clueState(clue, scene, [0, 15, -1, -1, -1, -1, -1]), 'holds');
  assert.equal(clueState(clue, scene, [0, 9, -1, -1, -1, -1, -1]), 'broken');
});

test('two plans are the same when the squares and the marks are', () => {
  const a = { at: [1, -1], marks: { 3: 'out' } };
  assert.ok(samePlan(a, { at: [1, -1], marks: { 3: 'out' } }));
  assert.ok(!samePlan(a, { at: [1, 2], marks: { 3: 'out' } }));
  assert.ok(!samePlan(a, { at: [1, -1], marks: { 3: 'maybe' } }));
  assert.ok(!samePlan(a, { at: [1, -1], marks: {} }));
  assert.ok(untouched({ at: [-1, 9], marks: {} }, 1));
  assert.ok(!untouched({ at: [4, 9], marks: {} }, 1));
  assert.ok(!untouched(a, 0));
});

test('every kind of statement has a short form in both languages, and it names the other person', () => {
  const scene = sceneById('mirabeau');
  for (const kind of KINDS) {
    const clue = { kind, who: 0, other: 1, room: 0, col: 1, row: 2, obj: 0, d: -2, n: 2 };
    for (const lang of ['de', 'en']) {
      const text = clueShort(clue, { scene, cast: scene.cast, lang });
      assert.ok(text && !/undefined|NaN/.test(text), `${kind}/${lang}: ${text}`);
      if (['same', 'apart', 'ns', 'ew'].includes(kind)) assert.match(text, /Pierre/);
      assert.doesNotMatch(text, /Delphine/);
    }
  }
});

test('everybody has a face the emblem can draw, and nobody in a scene looks like anybody else', () => {
  const ranges = emblemRanges('agent');
  for (const scene of scenes) {
    for (const p of scene.cast) {
      assert.equal(p.face.length, ranges.length, p.name);
      p.face.forEach((v, i) => assert.ok(Number.isInteger(v) && v >= 0 && v < ranges[i], `${p.name}: part ${i}`));
    }
    // Hat, hair and face are what tells people apart at 34 px; the collar and skin don't count.
    const looks = scene.cast.map((p) => p.face.slice(0, 3).join());
    assert.equal(new Set(looks).size, looks.length, `${scene.id}: two people look alike`);
  }
});

test('a plan belongs to the case it was made on, not to one that took its place', () => {
  assert.equal(planFits({ at: [], marks: {} }, { id: 'a' }), true, 'neither has been replaced');
  assert.equal(planFits({ at: [], marks: {} }, { id: 'a', rev: 3 }), false, 'the case is a new one');
  assert.equal(planFits({ at: [], marks: {}, rev: 3 }, { id: 'a', rev: 3 }), true);
  assert.equal(planFits({ at: [], marks: {}, rev: 3 }, { id: 'a', rev: 4 }), false, 'replaced again');
});

test('the names noted on a square are part of a plan', () => {
  const plan = { at: [-1, 9], marks: {}, who: { 4: [2, 0] } };
  assert.ok(samePlan(plan, { at: [-1, 9], marks: {}, who: { 4: [0, 2], 5: [] } }), 'whatever order they were noted in');
  assert.ok(!samePlan(plan, { at: [-1, 9], marks: {} }), 'a plan from before there were names');
  assert.ok(samePlan({ at: [1], marks: {}, who: {} }, { at: [1], marks: {} }));
  assert.ok(!untouched(plan, 1));
  assert.ok(untouched({ at: [-1, 9], marks: {}, who: { 4: [] } }, 1));
});

test('without help two people can share a row or a column, and the check names both', () => {
  const scene = sceneById('mirabeau');
  const n = scene.n;
  assert.deepEqual([...clashes(scene, [0, 3, -1, n + 1])].sort(), [0, 1], 'the same row');
  assert.deepEqual([...clashes(scene, [0, n * 2, -1, n + 1])].sort(), [0, 1], 'the same column');
  assert.equal(clashes(scene, [0, n + 1, -1, 2 * n + 2]).size, 0);
  for (const kase of cases.slice(0, 20)) assert.equal(clashes(sceneById(kase.scene), kase.solution).size, 0);
});

test('a stroke of the pencil is a straight line, whichever way the finger went further', () => {
  assert.deepEqual(strokeCells(7, 8, 8), [8]);
  assert.deepEqual(strokeCells(7, 7, 13), [7, 8, 9, 10, 11, 12, 13]);
  assert.deepEqual(strokeCells(7, 13, 7 + 7), [7, 8, 9, 10, 11, 12, 13], 'backwards, and a row too low at the end');
  assert.deepEqual(strokeCells(7, 2, 24), [2, 9, 16, 23], 'down the column, one column off at the end');
});

test('a stroke crosses off, notes somebody, and rubs out again', () => {
  const plan = { marks: { 1: 'out' }, who: { 2: [4], 3: [] } };
  const crossed = drawOver(plan, [1, 2, 3]);
  assert.deepEqual(crossed, { marks: { 1: 'out', 2: 'out', 3: 'out' }, who: {} });
  assert.deepEqual(plan, { marks: { 1: 'out' }, who: { 2: [4], 3: [] } }, 'the plan before it is untouched');
  assert.deepEqual(drawOver(crossed, [1, 2], { rub: true }).marks, { 3: 'out' });
  const noted = drawOver(plan, [1, 2], { person: 5 });
  assert.deepEqual(noted, { marks: {}, who: { 1: [5], 2: [4, 5], 3: [] } });
  assert.deepEqual(drawOver(noted, [1, 2], { person: 5, rub: true }).who, { 1: [], 2: [4], 3: [] });
});
