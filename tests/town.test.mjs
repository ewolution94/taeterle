// The site plan on the home page: every scene is on both sheets, and nothing stands on anything else.

import test from 'node:test';
import assert from 'node:assert/strict';
import { sceneName, scenes } from '../shared/scenes.mjs';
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
