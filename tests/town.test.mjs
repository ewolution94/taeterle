// The site plan on the home page: every scene is on both sheets, and nothing stands on anything else.

import test from 'node:test';
import assert from 'node:assert/strict';
import { islandScenes, sceneName, scenes } from '../shared/scenes.mjs';
import { PLACES, isle, onLand } from '../shared/isle.mjs';
import { squareOnSheet, town } from '../shared/town.mjs';

for (const [name, sheet] of Object.entries(town)) {
  test(`${name}: every scene has a building, and only scenes do`, () => {
    assert.deepEqual(Object.keys(sheet.spots).sort(), scenes.map((s) => s.id).sort());
  });

  test(`${name}: buildings and their names stay on the sheet, each a finger wide`, () => {
    for (const [id, b] of Object.entries(sheet.boxes)) {
      assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= sheet.w && b.y + b.h <= sheet.h, `${id} leaves the sheet`);
      assert.ok(b.w >= 44 && b.h >= 44, `${id} is too small to tap`);
      // The longest name is 164 wide at this size of type.
      const scene = scenes.find((s) => s.id === id);
      const long = Math.max(sceneName(scene, 'de').length, sceneName(scene, 'en').length) * 7.4;
      const x = sheet.spots[id].label[0];
      assert.ok(x - long / 2 >= 0 && x + long / 2 <= sheet.w, `${id}'s name is cut off`);
    }
  });

  test(`${name}: no two buildings share ground`, () => {
    const boxes = Object.entries(sheet.boxes);
    for (const [a, p] of boxes) for (const [b, q] of boxes) {
      if (a >= b) continue;
      const apart = p.x + p.w <= q.x || q.x + q.w <= p.x || p.y + p.h <= q.y || q.y + q.h <= p.y;
      assert.ok(apart, `${a} and ${b} overlap`);
    }
  });

  test(`${name}: no road runs through a building or its name`, () => {
    for (const road of sheet.roads) for (const p of road.along) for (const [id, b] of Object.entries(sheet.boxes)) {
      const inside = p.x > b.x - 6 && p.x < b.x + b.w + 6 && p.y > b.y - 6 && p.y < b.y + b.h + 6;
      assert.ok(!inside, `a road crosses ${id} at ${Math.round(p.x)}, ${Math.round(p.y)}`);
    }
  });
}

test('a square of a turned building is where the turn puts it', () => {
  const close = (p, x, y) => assert.ok(Math.hypot(p.x - x, p.y - y) < 0.01, `${p.x}, ${p.y}`);
  close(squareOnSheet([10, 20, 60, 0], 6, 0), 15, 25);
  close(squareOnSheet([10, 20, 60, 90], 6, 0), 65, 25);
});

/** The ferry with its pier and the line beside it, as a box. */
const quayBox = ({ ferry, pier, quay }) => {
  const [w, h] = ferry.across ? [104, 40] : [40, 104];
  const xs = [ferry.x - w / 2, ferry.x + w / 2, pier[0], pier[0] + pier[2], quay[0] - 45, quay[0] + 45];
  const ys = [ferry.y - h / 2, ferry.y + h / 2, quay[1] - 11, quay[1] + 3];
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
};
const apart = (p, q) => p.x + p.w <= q.x || q.x + q.w <= p.x || p.y + p.h <= q.y || q.y + q.h <= p.y;

for (const [name, sheet] of Object.entries(isle)) {
  test(`the island, ${name}: ten places, every scene among them under its own name`, () => {
    assert.deepEqual(Object.keys(sheet.spots).sort(), Object.keys(PLACES).sort());
    assert.equal(Object.keys(PLACES).length, 10);
    for (const scene of islandScenes) {
      assert.equal(PLACES[scene.id].n, scene.n, scene.id);
      for (const lang of ['de', 'en']) assert.equal(PLACES[scene.id][lang], sceneName(scene, lang));
    }
  });

  test(`the island, ${name}: places stay on the sheet, share no ground and leave the ferry its room`, () => {
    const boxes = Object.entries(sheet.boxes);
    for (const [a, p] of boxes) {
      assert.ok(p.x >= 0 && p.y >= 0 && p.x + p.w <= sheet.w && p.y + p.h <= sheet.h, `${a} leaves the sheet`);
      assert.ok(apart(p, quayBox(sheet)), `${a} is in the ferry's way`);
      for (const [b, q] of boxes) if (a < b) assert.ok(apart(p, q), `${a} and ${b} overlap`);
    }
  });

  test(`the island, ${name}: everything but the yacht stands on land, and no path runs through it`, () => {
    for (const [id, { at: [x, y, size] }] of Object.entries(sheet.spots)) {
      assert.equal(onLand(sheet.coast, x + size / 2, y + size / 2), id !== 'yacht', id);
      const b = sheet.boxes[id];
      for (const path of sheet.paths) for (const p of path.along) assert.ok(!(p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h), `a path crosses ${id}`);
    }
  });
}

for (const [name, sheet] of Object.entries(town)) {
  test(`${name}: the ferry lies clear of every building`, () => {
    for (const [id, b] of Object.entries(sheet.boxes)) assert.ok(apart(b, quayBox(sheet)), `${id} is in the ferry's way`);
  });
}
