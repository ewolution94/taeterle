// The shelf as it is shipped, and the case of the day.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ORDER, caseOfTheDay, dayKey, dayNumber } from '../shared/shelf.mjs';
import { sceneById } from '../shared/scenes.mjs';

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
