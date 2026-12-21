// A statement says one thing, in two languages, and the quick check the solver uses must agree
// with the slow one the generator uses — if they ever disagree, a case can be unsolvable.

import test from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, allowsPair, allowsUnary, beside, clueText, holds, isUnary, people } from '../shared/clues.mjs';
import { sceneById } from '../shared/scenes.mjs';
import { everyClue } from '../shared/generate.mjs';

const scene = sceneById('mirabeau');
const cast = scene.cast;
// A legal placement with at least one of every kind of statement in it:
//   Delphine C1 Lobby · Pierre A4 Kitchen · Nadia D5 Library · Costa E6 Terrace
//   Esther F2 Bar · Ivo B3 Lobby · Thea G7 Terrace
const pos = [0 * 7 + 2, 3 * 7 + 0, 4 * 7 + 3, 5 * 7 + 4, 1 * 7 + 5, 2 * 7 + 1, 6 * 7 + 6];

test('every kind of statement has a sentence in both languages', () => {
  const all = everyClue(scene, cast.length, pos);
  for (const kind of KINDS) {
    const clue = all.find((c) => c.kind === kind);
    assert.ok(clue, `the placement produced no "${kind}"`);
    for (const lang of ['de', 'en']) {
      const text = clueText(clue, { scene, cast, lang });
      assert.match(text, /\.$/, `${kind}/${lang} does not end in a full stop`);
      assert.ok(text.includes(cast[clue.who].name), `${kind}/${lang} does not name the person`);
      assert.ok(!/undefined|NaN|\[object/.test(text), `${kind}/${lang}: ${text}`);
    }
    assert.notEqual(
      clueText(clue, { scene, cast, lang: 'de' }),
      clueText(clue, { scene, cast, lang: 'en' }),
      `${kind} reads the same in both languages`,
    );
  }
});

test('an unknown kind is an error, not a silent empty sentence', () => {
  assert.throws(() => clueText({ kind: 'vibes', who: 0 }, { scene, cast, lang: 'en' }), /unknown clue kind/);
  assert.throws(() => holds({ kind: 'vibes', who: 0 }, scene, pos), /unknown clue kind/);
});

test('every statement the generator writes is true of the placement it came from', () => {
  for (const clue of everyClue(scene, cast.length, pos)) {
    assert.ok(holds(clue, scene, pos), `${clue.kind} ${JSON.stringify(clue)} is not true`);
  }
});

test('the quick check never rules out a square the slow one allows', () => {
  const all = everyClue(scene, cast.length, pos);
  for (const clue of all) {
    if (isUnary(clue)) {
      assert.ok(allowsUnary(clue, scene, pos[clue.who]), `${clue.kind} rules out its own answer`);
    } else if (clue.kind !== 'count') {
      assert.ok(allowsPair(clue, scene, clue.who, pos[clue.who], pos[clue.other]), `${clue.kind} from one side`);
      assert.ok(allowsPair(clue, scene, clue.other, pos[clue.other], pos[clue.who]), `${clue.kind} from the other`);
    }
  }
});

test('"beside" means next to it and in the same room — never diagonally, never through a wall', () => {
  const stove = scene.objects.findIndex((o) => o.icon === 'stove'); // B5, in the Kitchen
  const at = (r, c) => r * scene.n + c;
  assert.ok(beside(scene, at(3, 1), stove), 'directly above the stove');
  assert.ok(beside(scene, at(4, 0), stove), 'directly left of the stove');
  assert.ok(!beside(scene, at(3, 0), stove), 'diagonally is not beside');
  assert.ok(!beside(scene, at(4, 3), stove), 'two squares away is not beside');
  // The bookcase is at F4, in the Library. F5 below it is in the Library too, so that is beside
  // it; F3 directly above it is in the Bar, so that is not — the wall counts.
  const books = scene.objects.findIndex((o) => o.icon === 'books');
  assert.ok(beside(scene, at(4, 5), books), 'below the bookcase, same room');
  assert.ok(!beside(scene, at(2, 5), books), 'next to it through a wall is not beside');
});

test('a "shares the room with" statement depends on everyone, so it names everyone', () => {
  assert.deepEqual(people({ kind: 'count', who: 0, n: 1 }, 7), [0, 1, 2, 3, 4, 5, 6]);
  assert.deepEqual(people({ kind: 'room', who: 2, room: 0 }, 7), [2]);
  assert.deepEqual(people({ kind: 'same', who: 2, other: 5 }, 7), [2, 5]);
});
