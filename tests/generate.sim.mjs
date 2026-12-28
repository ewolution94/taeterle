// The long run: the generator over hundreds of seeds, every case solved from its statements
// alone. Minutes rather than seconds, so it stays out of CI and runs here with
// `npm run test:sim` before a push that touches the rules, the clues or the scenes.

import test from 'node:test';
import assert from 'node:assert/strict';
import { islandScenes, scenes as town, withCast } from '../shared/scenes.mjs';
import { CROWD } from '../shared/island.mjs';
import { asPlayed, checkCase, makeCase } from '../shared/generate.mjs';
import { RULES, clueText } from '../shared/clues.mjs';
import { difficultyOf } from '../shared/solve.mjs';

const SEEDS = Number(process.env.SEEDS ?? 120);
// One building only, so ten of these can run side by side: SCENE=wendelstein npm run test:sim
// The island's people are dealt per case: one deal will do here.
const cast = (scene) => [...scene.regulars, ...Object.keys(CROWD).filter((key) => !scene.regulars.includes(key))].slice(0, scene.n);
const all = town.concat(islandScenes.map((scene) => withCast(scene, cast(scene))));
const scenes = all.filter((scene) => !process.env.SCENE || scene.id === process.env.SCENE);

test('every case from every scene over many seeds has exactly one answer', { timeout: 600000 }, () => {
  const tally = { easy: 0, medium: 0, hard: 0, expert: 0 };
  let made = 0;
  for (const scene of scenes) {
    for (let seed = 1; seed <= SEEDS; seed++) {
      for (const swaps of [0, 1, 2, 3]) {
        const kase = makeCase(scene, { seed, swaps, attempts: 30 });
        if (!kase) continue;
        made++;
        tally[kase.difficulty]++;
        const problems = checkCase(scene, kase);
        assert.deepEqual(problems, [], `${scene.id} seed ${seed} swaps ${swaps}`);
        // Both languages, for every statement, on every case: no sentence may come out broken.
        for (const clue of kase.clues) {
          for (const lang of ['de', 'en']) {
            const text = clueText(clue, { scene, cast: scene.cast, lang });
            assert.ok(text.length > 10 && !/undefined|NaN/.test(text), `${scene.id}/${seed}: ${text}`);
          }
        }
      }
    }
  }
  console.log(`${made} cases:`, tally);
  assert.ok(made > SEEDS, 'the generator produced almost nothing');
  assert.ok(tally.easy > 0 && tally.medium > 0 && tally.hard > 0, 'not every difficulty turns up');
});

test('what we ship never needs a guess', { timeout: 600000 }, () => {
  for (const scene of scenes) {
    for (const difficulty of ['easy', 'medium', 'hard']) {
      let found = 0;
      // Hard cases on a 9×9 plan are rare: forty seeds may hold none, so the search goes on until one turns up.
      for (let seed = 1; seed <= (found ? 40 : 400) && found < 5; seed++) {
        const kase = makeCase(scene, { seed: seed * 17, difficulty, attempts: 30 });
        if (!kase) continue;
        found++;
        assert.equal(difficultyOf(scene, scene.cast.length, asPlayed(scene, kase)), difficulty);
      }
      assert.ok(found > 0, `${scene.id}: no ${difficulty} case at all`);
    }
  }
});

test('a case can be built round every rule about everybody', { timeout: 600000 }, () => {
  for (const scene of scenes.filter((s) => s.season)) {
    const never = [];
    for (const rule of Object.keys(RULES)) {
      let found = 0;
      // As hard as the shelf has them (tools/cases.mjs): asked for no difficulty, few come out that need no guess.
      const difficulty = rule === 'empty' || rule === 'paired' ? 'hard' : 'medium';
      for (let seed = 1; seed <= 500 && found < 1; seed++) {
        const kase = makeCase(scene, { seed: seed * 7, attempts: 30, rule, difficulty });
        if (!kase) continue;
        found++;
        assert.equal(kase.rules[0].kind, rule);
        assert.deepEqual(checkCase(scene, kase), [], `${scene.id}: ${rule}`);
      }
      if (!found) never.push(rule);
    }
    // In a small place some say too much (every stool taken, in a bar with six people): the shelf then takes another (tools/new-case.mjs).
    assert.ok(never.length <= (scene.n < 8 ? 4 : 1), `${scene.id}: no case with ${never.join(', ')}`);
  }
});
