// The generator, on a few fixed seeds. The long run over hundreds of them is
// tests/generate.sim.mjs, which is `npm run test:sim` and not CI (CLAUDE.md).

import test from 'node:test';
import assert from 'node:assert/strict';
import { sceneById, scenes } from '../shared/scenes.mjs';
import { asPlayed, checkCase, everyClue, givesAway, harden, makeCase, mulberry32, randomPlacement, thin } from '../shared/generate.mjs';
import { countSolutions, difficultyOf, killerOf } from '../shared/solve.mjs';

test('the same seed makes the same case, every time', () => {
  const scene = sceneById('mirabeau');
  const a = makeCase(scene, { seed: 4242 });
  const b = makeCase(scene, { seed: 4242 });
  assert.deepEqual(a, b);
});

test('a different seed makes a different case', () => {
  const scene = sceneById('mirabeau');
  const a = makeCase(scene, { seed: 1 });
  const b = makeCase(scene, { seed: 2 });
  assert.notDeepEqual(a.solution, b.solution);
});

test('every scene can produce a case', () => {
  for (const scene of scenes) {
    let kase = null;
    for (let seed = 15; seed < 30 && !kase; seed++) kase = makeCase(scene, { seed });
    assert.ok(kase, `${scene.id} made no case from fifteen seeds`);
    assert.deepEqual(checkCase(scene, kase), [], `${scene.id}`);
  }
});

test('a case has exactly one answer, and dropping any statement would break that', () => {
  const scene = sceneById('abendrot');
  const kase = makeCase(scene, { seed: 82 });
  const castSize = scene.cast.length;
  assert.equal(countSolutions(scene, castSize, asPlayed(scene, kase), 3).count, 1);
  for (let i = 0; i < kase.clues.length; i++) {
    const without = kase.clues.slice(0, i).concat(kase.clues.slice(i + 1));
    const found = countSolutions(scene, castSize, asPlayed(scene, { ...kase, clues: without }), 2);
    assert.ok(
      !found.exhausted || found.count !== 1,
      `statement ${i} (${kase.clues[i].kind}) is not needed — the case would still have one answer`,
    );
  }
});

test('the killer really is the one alone with the victim', () => {
  for (const scene of scenes) {
    const kase = makeCase(scene, { seed: 500 });
    if (!kase) continue;
    assert.equal(killerOf(scene, kase.solution, kase.victim), kase.killer, scene.id);
    assert.notEqual(kase.killer, kase.victim, scene.id);
  }
});

test('a case reads like a case: several kinds, nobody left out, something about the place', () => {
  for (const scene of scenes) {
    for (const seed of [12, 40]) {
      const kase = makeCase(scene, { seed });
      if (!kase) continue;
      const kinds = {};
      const named = new Set();
      for (const c of kase.clues) {
        kinds[c.kind] = (kinds[c.kind] ?? 0) + 1;
        named.add(c.who);
        if (c.other !== undefined) named.add(c.other);
      }
      const where = `${scene.id}/${seed}`;
      assert.ok(Object.keys(kinds).length >= 4, `${where}: only ${Object.keys(kinds).length} kinds`);
      assert.ok(Math.max(...Object.values(kinds)) <= 3, `${where}: too many of one kind`);
      named.add(kase.victim); // on the plan from the start, so a statement about them is optional
      assert.equal(named.size, scene.cast.length, `${where}: somebody is never mentioned`);
      assert.ok(kase.clues.some((c) => c.kind === 'room' || c.kind === 'beside'), `${where}: nothing about the place`);
    }
  }
});

test('asking for a difficulty gets that difficulty', () => {
  const scene = sceneById('kolibri');
  for (const difficulty of ['easy', 'medium', 'hard']) {
    let found = null;
    for (let seed = 900; seed < 960 && !found; seed++) found = makeCase(scene, { seed, difficulty });
    assert.ok(found, `no ${difficulty} case in sixty seeds`);
    assert.equal(found.difficulty, difficulty);
  }
});

test('hardening keeps the same answer and leaves something about the place', () => {
  const scene = sceneById('steinhaus');
  const castSize = scene.cast.length;
  const rnd = mulberry32(99);
  const pos = randomPlacement(scene, castSize, rnd);
  const all = everyClue(scene, castSize, pos);
  const thinned = thin(scene, castSize, all, rnd);
  const harder = harden(scene, castSize, thinned, all, rnd, 2);
  const found = countSolutions(scene, castSize, harder, 3);
  assert.equal(found.count, 1, 'hardening changed how many answers there are');
  assert.deepEqual(found.first, pos, 'hardening changed the answer');
  const onItsOwn = harder.filter((c) => ['beside', 'room', 'col', 'row'].includes(c.kind));
  assert.ok(onItsOwn.length >= 2, 'nothing left that can be read without another person');
});

test('a case is never harder than the hardest we ship', () => {
  const scene = sceneById('wendelstein');
  const kase = makeCase(scene, { seed: 2026, difficulty: 'hard' }) ?? makeCase(scene, { seed: 2026 });
  assert.notEqual(difficultyOf(scene, scene.cast.length, asPlayed(scene, kase)), 'expert', 'a shipped case needs no guessing');
});

test('checkCase catches a case somebody has broken', () => {
  const scene = sceneById('mirabeau');
  const kase = makeCase(scene, { seed: 8 });
  assert.deepEqual(checkCase(scene, kase), []);
  const movedKiller = { ...kase, killer: (kase.killer + 1) % scene.cast.length };
  assert.ok(checkCase(scene, movedKiller).length > 0, 'a wrong killer slipped through');
  const oneStatementShort = { ...kase, clues: kase.clues.slice(1) };
  assert.ok(checkCase(scene, oneStatementShort).length > 0, 'a case with two answers slipped through');
  const onAnObject = { ...kase, solution: [scene.objects[0].cell, ...kase.solution.slice(1)] };
  assert.ok(checkCase(scene, onAnObject).length > 0, 'somebody standing on the furniture slipped through');
});

test('no case names its killer before anybody is placed', () => {
  const scene = sceneById('mirabeau');
  // Thea lies in the Library (G4), and the bookcase stands in there too.
  const given = {
    victim: 6,
    solution: [33, 10, 42, 2, 39, 15, 27],
    clues: [{ kind: 'beside', who: 0, obj: 4 }],
  };
  assert.equal(givesAway(scene, given), true, 'beside something in the victim’s room');
  assert.equal(givesAway(scene, { ...given, clues: [{ kind: 'room', who: 0, room: 3 }] }), true, 'in the victim’s room');
  assert.equal(givesAway(scene, { ...given, clues: [{ kind: 'same', who: 6, other: 0 }] }), true, 'in the same room as the victim');
  assert.equal(givesAway(scene, { ...given, clues: [{ kind: 'col', who: 0, col: 5 }] }), false, 'a column runs through more rooms');
  // Everybody else's own card puts them in another room, so Delphine is the only one left.
  const others = [1, 2, 3, 4, 5].map((who) => ({ kind: 'room', who, room: 0 }));
  assert.equal(givesAway(scene, { ...given, clues: [{ kind: 'col', who: 0, col: 5 }, ...others] }), true, 'the only one left');
  for (const s of scenes) {
    for (const seed of [70, 71]) {
      const kase = makeCase(s, { seed });
      if (kase) assert.equal(givesAway(s, kase), false, `${s.id}/${seed}`);
    }
  }
});

test('no statement says where the victim is: the plan already shows it', () => {
  for (const scene of scenes) {
    const kase = makeCase(scene, { seed: 40 });
    if (!kase) continue;
    for (const c of kase.clues) {
      assert.ok(
        !(c.who === kase.victim && ['room', 'notroom', 'col', 'row', 'beside'].includes(c.kind)),
        `${scene.id}: "${c.kind}" about the victim`,
      );
    }
  }
});
