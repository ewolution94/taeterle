// A statement says one thing, in two languages, and the quick check the solver uses must agree
// with the slow one the generator uses — if they ever disagree, a case can be unsolvable.

import test from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, RULES, SEATS, allowsPair, allowsUnary, asHidden, beside, clueText, holds, isBlocked, isSeat, isUnary, keepsOff, people, ruleCanHold, ruleText } from '../shared/clues.mjs';
import { islandScenes, sceneById, scenes as town } from '../shared/scenes.mjs';
import { everyClue, rulesTooMuch } from '../shared/generate.mjs';

const scenes = town.concat(islandScenes);
const scene = sceneById('mirabeau');
const cast = scene.cast;
// A legal placement with at least one of every kind of statement in it:
//   Delphine C1 Lobby · Pierre A4 Kitchen · Nadia D5 Library · Costa E6 Terrace
//   Esther F2 Bar · Ivo B3 Lobby · Thea G7 Terrace
const pos = [0 * 7 + 2, 3 * 7 + 0, 4 * 7 + 3, 5 * 7 + 4, 1 * 7 + 5, 2 * 7 + 1, 6 * 7 + 6];

test('every kind of statement has a sentence in both languages', () => {
  // Delphine and Nadia are both in an armchair here, so nobody is the only one.
  const all = everyClue(scene, cast.length, pos).concat({ kind: 'only', who: 0, seat: 'armchair' });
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

test('"the only person in an armchair" is about everybody, and it can be read off one person', () => {
  const chairs = scene.seats.filter((s) => s.kind === 'armchair').map((s) => s.cell);
  const only = { kind: 'only', who: 0, seat: 'armchair' };
  assert.ok(chairs.includes(pos[0]) && chairs.includes(pos[2]));
  assert.ok(!holds(only, scene, pos), 'Nadia is in one too');
  const moved = pos.with(2, 4 * 7 + 4);
  assert.ok(holds(only, scene, moved));
  assert.ok(!holds(only, scene, moved.with(0, 0)), 'and Delphine has to be in one');
  assert.ok(keepsOff(only, scene, 2, chairs[0]) && !keepsOff(only, scene, 0, chairs[0]));
  assert.ok(everyClue(scene, cast.length, moved).some((c) => c.kind === 'only' && c.who === 0));
});

test('with the victim to place, they say one thing: alone with the killer', () => {
  const kase = { victim: 1, clues: [{ kind: 'ns', who: 1, other: 4, d: 2 }, { kind: 'room', who: 0, room: 0 }], more: [{ kind: 'row', who: 3, row: 5 }] };
  const said = asHidden(kase);
  assert.deepEqual(said.filter((c) => c.who === 1), [{ kind: 'count', who: 1, n: 1, killer: true }]);
  assert.deepEqual(said.find((c) => c.kind === 'ns'), { kind: 'ns', who: 4, other: 1, d: -2 }, 'the other one says it, the other way round');
  assert.equal(said.length, 4);
  assert.match(clueText(said[0], { scene, cast, lang: 'de' }), /allein mit dem Täter/);
});

test('a bed is one piece on two squares: beside it, and on it, count for both', () => {
  const hut = sceneById('wendelstein');
  const bunk = hut.objects.findIndex((o) => o.icon === 'bed'); // D1 and E1, in the Dormitory
  const free = [...Array(36).keys()].filter((cell) => beside(hut, cell, bunk) && !isBlocked(hut, cell));
  assert.deepEqual(free, [5, 9, 10], 'F1, D2 and E2, but not C1 through the wall, and not the bunk itself');
  const dome = sceneById('sternwarte');
  assert.deepEqual([...Array(36).keys()].filter((cell) => isSeat(dome, cell, 'cot')), [2, 8, 22, 23]);
});

test('whatever is made to sit or lie on has room for somebody, in every building', () => {
  const RESTS = ['bed', 'cot', 'bench', 'sofa', 'lounger', 'chair', 'armchair'];
  for (const s of scenes) {
    for (const o of s.objects) {
      assert.equal(Boolean(o.seat), RESTS.includes(o.icon), `${s.id}: ${o.en}`);
      for (const cell of o.cells) assert.equal(isBlocked(s, cell), !o.seat, `${s.id}: ${o.en}`);
      if (o.seat) assert.ok(SEATS[o.seat] && o.cells.every((cell) => isSeat(s, cell, o.seat)), `${s.id}: ${o.en} as a seat`);
    }
  }
  const hut = sceneById('wendelstein');
  const lying = [3, 2 * 6 + 5, 6, 1 * 6 + 4, 4 * 6 + 1, 5 * 6 + 2];
  assert.ok(everyClue(hut, 6, lying).some((c) => c.kind === 'only' && c.who === 0 && c.seat === 'bunk'), 'and a statement can say so');
});

test('a rule about everybody: said in both languages, and never given up on too early', () => {
  for (const kind of Object.keys(RULES)) {
    for (const seat of ['taken', 'free'].includes(kind) ? Object.keys(SEATS) : [undefined]) {
      for (const lang of ['de', 'en']) assert.match(ruleText({ kind, seat }, lang), /^[A-Z][^{}]+\.$/);
      assert.doesNotMatch(ruleText({ kind, seat }, 'en') + ruleText({ kind, seat }, 'de'), /undefined| an? every/);
    }
  }
  assert.equal(ruleText({ kind: 'taken', seat: 'lounger' }, 'de'), 'Auf jeder Liege ist jemand.');
  assert.equal(ruleText({ kind: 'taken', seat: 'armchair' }, 'en'), 'There is someone in every armchair.');
  assert.equal(ruleText({ kind: 'free', seat: 'armchair' }, 'de'), 'Niemand ist in einem Sessel.');

  // Lobby two, Kitchen, Library, Bar one each, Terrace two.
  const rooms = scene.rooms.map((_, r) => pos.filter((cell) => scene.room[cell] === r).length);
  const says = {
    each: rooms.every((n) => n > 0), empty: rooms.filter((n) => !n).length === 1,
    paired: !rooms.includes(1), most: rooms.every((n) => n <= 2),
    'taken armchair': scene.sits.filter((s) => s.kind === 'armchair').every((s) => s.cells.some((c) => pos.includes(c))),
    'free armchair': !pos.some((c) => isSeat(scene, c, 'armchair')),
  };
  for (const [name, true_] of Object.entries(says)) {
    const [kind, seat] = name.split(' ');
    const rule = { kind, seat };
    assert.equal(ruleCanHold(rule, scene, pos), true_, name);
    // Lift people one after the other: what holds in the end could hold all along.
    if (true_) for (let i = 0; i < pos.length; i++) assert.ok(ruleCanHold(rule, scene, pos.map((c, p) => (p <= i ? -1 : c))), `${name}, ${i + 1} lifted`);
  }
});

test('a rule that says where most people are is too much, however many steps the case takes', () => {
  const tooMuch = (id, victimAt, rule) => rulesTooMuch(sceneById(id), victimAt, [rule]);
  // Three coils of rope and six people to place: two ways to fill the squares are left.
  assert.ok(tooMuch('markt', 17, { kind: 'taken', seat: 'coil' }));
  assert.ok(tooMuch('yacht', 20, { kind: 'taken', seat: 'lounger' }));
  assert.ok(tooMuch('leuchtturm', 19, { kind: 'paired' }));
  // One sofa of eight people: thousands.
  assert.ok(!tooMuch('flughafen', 53, { kind: 'taken', seat: 'sofa' }));
});
