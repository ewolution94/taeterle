// What a device keeps is the only copy of somebody's solved cases: read with care, whoever wrote it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fitted, readSaved } from '../src/lib/saved.ts';

// Written by the version that was live on 2026-12-23, played by hand.
const text = readFileSync(new URL('./e2e/live-save.json', import.meta.url), 'utf8');
const live = JSON.parse(text);

test('a save from the version before comes through as it was', () => {
  assert.deepEqual(readSaved(text), live);
});

test('plans from before the notes had names keep everything they have', () => {
  const old = { solved: ['a'], progress: { b: { at: [3, -1], marks: { 4: 'out', 5: 'maybe' } } } };
  assert.deepEqual(readSaved(JSON.stringify(old)), { solved: ['a'], progress: { b: { ...old.progress.b, who: {}, hidden: false } }, saves: {} });
});

test('one damaged entry takes nothing else with it', () => {
  for (const bad of [null, 7, 'x', [], {}, { at: null }, { at: 3 }, { at: [] }]) {
    const read = readSaved(JSON.stringify({ ...live, progress: { ...live.progress, 'mirabeau-e4': bad } }));
    assert.deepEqual(read, live);
  }
  assert.deepEqual(readSaved(JSON.stringify({ ...live, solved: ['a', null, 'a', 3, 'b'] })).solved, ['a', 'b']);
  assert.deepEqual(readSaved(JSON.stringify({ ...live, saves: 'gone' })), { ...live, saves: {} });
  for (const nothing of [null, '', '{"solved":[', '3', '[]', 'null']) assert.equal(readSaved(nothing), null);
});

test('a plan fits its case: everybody on a square there is, the body where it was found', () => {
  const plan = { at: [99, -1, 4], marks: {}, hidden: false };
  assert.deepEqual(fitted(plan, 4, 49, 1, 16).at, [-1, 16, 4, -1]);
  assert.deepEqual(fitted({ ...plan, hidden: true }, 3, 49, 1, 16).at, [-1, -1, 4]);
});
