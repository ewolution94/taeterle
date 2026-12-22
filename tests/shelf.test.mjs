// The shelf as it is shipped, and the case of the day.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ORDER, WEEK, caseOfTheDay, dayKey, dayNumber, nextAfter } from '../shared/shelf.mjs';
import { isLarge, sceneById, scenes } from '../shared/scenes.mjs';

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

test('the case of the day is the same one all day, and a new one tomorrow', () => {
  const morning = new Date(2026, 11, 21, 7, 30);
  const night = new Date(2026, 11, 21, 23, 15);
  const tomorrow = new Date(2026, 11, 22, 7, 30);
  assert.equal(caseOfTheDay(shelf, morning).id, caseOfTheDay(shelf, night).id);
  assert.notEqual(caseOfTheDay(shelf, morning).id, caseOfTheDay(shelf, tomorrow).id);
});

test('the day is the device’s own day, not a time zone far away', () => {
  assert.equal(dayKey(new Date(2026, 0, 1, 0, 5)), '2026-01-01');
  assert.equal(dayKey(new Date(2026, 11, 31, 23, 55)), '2026-12-31');
  assert.equal(dayNumber(new Date(2026, 0, 1, 23, 59)), 0);
  assert.equal(dayNumber(new Date(2026, 0, 2, 0, 1)), 1);
  // Across both clock changes, every day gets a number of its own.
  assert.equal(dayNumber(new Date(2027, 2, 29, 0, 30)) - dayNumber(new Date(2027, 2, 28, 0, 30)), 1);
  assert.equal(dayNumber(new Date(2026, 9, 26, 0, 30)) - dayNumber(new Date(2026, 9, 25, 0, 30)), 1);
});

test('a year of days never runs out of cases', () => {
  const seen = new Set();
  for (let d = 0; d < 400; d++) {
    const date = new Date(2026, 11, 21);
    date.setDate(date.getDate() + d);
    const kase = caseOfTheDay(shelf, date);
    assert.ok(kase, `day ${d} has no case`);
    seen.add(kase.id);
  }
  assert.ok(seen.size >= 200, `only ${seen.size} different cases in 400 days`);
});

test('the week goes from easy to hard: Monday easy, Friday hard', () => {
  // 2026-12-21 is a Monday.
  for (let d = 0; d < 14; d++) {
    const date = new Date(2026, 11, 21 + d, 12);
    assert.equal(caseOfTheDay(shelf, date).difficulty, WEEK[date.getDay()], date.toDateString());
  }
  assert.equal(caseOfTheDay(shelf, new Date(2026, 11, 21, 12)).difficulty, 'easy');
  assert.equal(caseOfTheDay(shelf, new Date(2026, 11, 25, 12)).difficulty, 'hard');
});

test('two days in a row never share a floor plan', () => {
  let last = null;
  for (let d = 0; d < 400; d++) {
    const kase = caseOfTheDay(shelf, new Date(2026, 11, 21 + d, 12));
    if (last) assert.notEqual(kase.scene, last.scene, `day ${d}: ${last.id} then ${kase.id}`);
    last = kase;
  }
});

test('no case of the day comes back within five months', () => {
  const when = new Map();
  for (let d = 0; d < 400; d++) {
    const kase = caseOfTheDay(shelf, new Date(2026, 11, 21 + d, 12));
    if (when.has(kase.id)) assert.ok(d - when.get(kase.id) >= 150, `${kase.id} again after ${d - when.get(kase.id)} days`);
    when.set(kase.id, d);
  }
});

test('after a solved case comes today’s, then the building’s next, then the next building', () => {
  const by = (id) => shelf.cases.find((k) => k.id === id);
  const all = shelf.cases.map((k) => k.id);
  const here = all.filter((id) => id.startsWith('mirabeau-'));
  const solved = ['mirabeau-e2'];
  assert.equal(nextAfter(shelf, by('mirabeau-e2'), solved, by('seebad-m1')).id, 'seebad-m1');
  assert.equal(nextAfter(shelf, by('mirabeau-e2'), [...solved, 'seebad-m1'], by('seebad-m1')).id, 'mirabeau-e3');
  assert.equal(nextAfter(shelf, by('mirabeau-e10'), ['mirabeau-e10']).id, 'mirabeau-m1', 'on to the next difficulty');
  assert.equal(nextAfter(shelf, by('mirabeau-h10'), ['mirabeau-h10']).id, 'mirabeau-e1', 'back to one that was skipped');
  assert.equal(nextAfter(shelf, by('mirabeau-e2'), here).id, 'abendrot-e1', 'the building is done');
  assert.equal(nextAfter(shelf, by('mirabeau-e2'), all), null, 'everything is done');
});

test('the large cases are there, and never the case of the day', () => {
  const large = shelf.cases.filter((k) => isLarge(sceneById(k.scene)));
  assert.equal(large.length, 30 * scenes.filter(isLarge).length);
  for (const kase of shelf.cases) assert.equal(kase.daily === false, isLarge(sceneById(kase.scene)), kase.id);
  for (let d = 0; d < 400; d++) {
    const kase = caseOfTheDay(shelf, new Date(2026, 11, 21 + d));
    assert.ok(!isLarge(sceneById(kase.scene)), `day ${d} is ${kase.id}`);
  }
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
  assert.equal(after(ordinary, shelf.cases.filter((k) => k.daily !== false)), one);
});
