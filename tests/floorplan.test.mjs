// The drawing under the plan: a floor for every room, and a wall wherever the room changes.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scenes } from '../shared/scenes.mjs';
import { innerWalls, roomPaths, squareLines, windows } from '../shared/floorplan.mjs';

const read = (file) => readFileSync(new URL(`../src/components/${file}`, import.meta.url), 'utf8');
const floors = new Set([...read('../lib/floors.ts').matchAll(/^ {2}([a-z]+): \{ base/gm)].map((m) => m[1]));
const grounds = new Set([...read('Ground.svelte').matchAll(/^ {4}([a-z]+): \{ base/gm)].map((m) => m[1]));

for (const scene of scenes) {
  const { n, room } = scene;

  test(`${scene.id}: its ground and every floor are drawn`, () => {
    assert.ok(grounds.has(scene.ground), scene.ground);
    for (const r of scene.rooms) assert.ok(floors.has(r.floor), `${r.en}: ${r.floor}`);
  });

  test(`${scene.id}: rooms next to each other have different floors`, () => {
    room.forEach((r, cell) => {
      for (const next of [cell % n < n - 1 ? cell + 1 : -1, cell + n]) {
        if (next < 0 || next >= n * n || room[next] === r) continue;
        assert.notEqual(scene.rooms[r].floor, scene.rooms[room[next]].floor, `${scene.rooms[r].en} and ${scene.rooms[room[next]].en}`);
      }
    });
  });

  test(`${scene.id}: walls and square lines between them cover every inner edge once`, () => {
    let walls = 0;
    for (const [, x, y, dir, to] of innerWalls(scene).matchAll(/M(\d+) (\d+)([HV])(\d+)/g)) walls += (to - (dir === 'H' ? x : y)) / 100;
    const lines = squareLines(scene).match(/M/g).length;
    assert.equal(walls + lines, 2 * n * (n - 1));
    assert.equal(roomPaths(scene).join('').match(/M/g).length, n * n);
  });

  test(`${scene.id}: it has windows, none past a corner`, () => {
    const list = windows(scene);
    assert.ok(list.length >= 4);
    for (const w of list) {
      const from = w.upright ? w.y : w.x;
      assert.ok(from > 20 && from + w.length < n * 100 - 20);
    }
  });
}
