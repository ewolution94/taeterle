// Every piece of furniture a scene names has a drawing, and every drawing is used.
//
// The glyphs are TypeScript (src/lib/glyphs.ts) and the test is plain Node, so the names are read
// out of the source rather than imported. That is enough: what can go wrong is a scene naming an
// icon nobody drew, which would leave an empty square on the plan.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SEATS } from '../shared/clues.mjs';
import { islandScenes, scenes as town } from '../shared/scenes.mjs';

const scenes = town.concat(islandScenes);
const source = readFileSync(new URL('../src/lib/glyphs.ts', import.meta.url), 'utf8');
const drawn = new Set([...source.matchAll(/^ {2}([a-z]+): \[/gm)].map((m) => m[1]));
const used = new Set(scenes.flatMap((scene) => scene.objects.map((o) => o.icon).concat(scene.seats.map((s) => SEATS[s.kind].icon))));

test('every icon a scene names is drawn', () => {
  const missing = [...used].filter((name) => !drawn.has(name));
  assert.deepEqual(missing, [], `no drawing for: ${missing.join(', ')}`);
});

test('no drawing is left over', () => {
  const spare = [...drawn].filter((name) => !used.has(name));
  assert.deepEqual(spare, [], `drawn but never placed: ${spare.join(', ')}`);
});

test('the fallback is one of the drawings', () => {
  assert.ok(drawn.has('crate'), 'Glyph.svelte falls back to "crate" when a name is unknown');
});
