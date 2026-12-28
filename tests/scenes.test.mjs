// Every scene is a place you could really stand in: the rooms are whole, the objects are on the
// floor plan, and somebody can be put in every row and every column without standing on one.

import test from 'node:test';
import assert from 'node:assert/strict';
import { CROWD, ISLAND } from '../shared/island.mjs';
import { SCENES, islandScenes, prepare, sceneName, scenes as town, withCast } from '../shared/scenes.mjs';
import { openCells } from '../shared/solve.mjs';
import { randomPlacement, mulberry32 } from '../shared/generate.mjs';

const scenes = town.concat(islandScenes);

test('there are scenes, and each has a unique id', () => {
  assert.ok(scenes.length >= 6, 'at least six scenes');
  assert.equal(new Set(scenes.map((s) => s.id)).size, scenes.length);
});

for (const raw of SCENES.concat(ISLAND)) {
  test(`${raw.id}: the map is square`, () => {
    assert.equal(raw.map.length, raw.n);
    for (const row of raw.map) assert.equal(row.length, raw.n, `row "${row}"`);
  });

  test(`${raw.id}: every room is one connected piece of at least three squares`, () => {
    const scene = prepare(raw);
    for (let r = 0; r < scene.rooms.length; r++) {
      const cells = [];
      for (let c = 0; c < scene.n * scene.n; c++) if (scene.room[c] === r) cells.push(c);
      assert.ok(cells.length >= 3, `${scene.rooms[r].en} has ${cells.length} squares`);
      // Flood fill from the first square; a room in two pieces can't all be reached.
      const seen = new Set([cells[0]]);
      const queue = [cells[0]];
      while (queue.length) {
        const cell = queue.pop();
        const row = Math.floor(cell / scene.n);
        const col = cell % scene.n;
        for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nr = row + dr;
          const nc = col + dc;
          if (nr < 0 || nc < 0 || nr >= scene.n || nc >= scene.n) continue;
          const next = nr * scene.n + nc;
          if (scene.room[next] !== r || seen.has(next)) continue;
          seen.add(next);
          queue.push(next);
        }
      }
      assert.equal(seen.size, cells.length, `${scene.rooms[r].en} is in more than one piece`);
    }
  });

  test(`${raw.id}: objects stand on real squares, one each, a bed on two`, () => {
    const scene = prepare(raw);
    const cells = scene.objects.concat(scene.seats).flatMap((o) => o.cells);
    assert.equal(new Set(cells).size, cells.length, 'two things on one square');
    for (const at of raw.objects.map((o) => o.at).concat(Object.values(raw.seats).flat())) {
      assert.ok(at.length === 2 || at.length === 4, `${at}: one square or two`);
      assert.ok(at.every((line) => line >= 0 && line < scene.n), `${at} is off the plan`);
    }
    for (const o of scene.objects.concat(scene.seats)) {
      if (o.cells.length < 2) continue;
      const [head, foot] = o.cells;
      assert.equal(foot - head, o.lies === 'across' ? 1 : scene.n, 'a bed runs right or down from its head');
      assert.equal(scene.room[head], scene.room[foot], 'a bed goes through a wall');
    }
    // Every row and every column has to hold somebody, so none of them may be furnished solid.
    const open = openCells(scene);
    for (let line = 0; line < scene.n; line++) {
      assert.ok(open.some((c) => Math.floor(c / scene.n) === line), `row ${line + 1} is furniture all the way across`);
      assert.ok(open.some((c) => c % scene.n === line), `column ${line + 1} is furniture all the way down`);
    }
  });

  test(`${raw.id}: the cast fills the grid, and everybody can be placed`, () => {
    // On the island the cast is dealt per case: here, whoever is always there and the first of the crowd.
    const guests = Object.keys(CROWD).filter((key) => !raw.regulars?.includes(key));
    const scene = withCast(prepare(raw), raw.season && [...raw.regulars, ...guests].slice(0, raw.n));
    assert.equal(scene.cast.length, scene.n, 'one person per row and per column');
    assert.equal(new Set(scene.cast.map((p) => p.name)).size, scene.n, 'two people share a name');
    // A token on the plan is two letters and a name in the cast strip is the first name, so
    // neither may repeat — "RG" twice on one plan can't be read.
    const initials = scene.cast.map((p) => {
      const parts = p.name.split(' ');
      return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : p.name.slice(0, 2)).toUpperCase();
    });
    assert.equal(new Set(initials).size, scene.n, `two people share the initials ${initials.join(' ')}`);
    const firstNames = scene.cast.map((p) => p.name.split(' ')[0]);
    assert.equal(new Set(firstNames).size, scene.n, 'two people share a first name');
    assert.ok(randomPlacement(scene, scene.cast.length, mulberry32(7)), 'no legal placement at all');
  });

  test(`${raw.id}: every room, object and person is written in both languages`, () => {
    for (const room of raw.rooms) for (const key of room.closed ? ['de', 'en'] : ['de', 'en', 'inDe', 'inEn']) assert.ok(room[key], `${room.key}.${key}`);
    for (const o of raw.objects) for (const key of ['de', 'en', 'nebenDe', 'besideEn', 'icon']) assert.ok(o[key], `${o.en}.${key}`);
    for (const p of raw.cast) for (const key of ['name', 'roleDe', 'roleEn']) assert.ok(p[key], `${p.name}.${key}`);
  });
}

test('every piece of furniture names itself in its own phrase, so a statement can show its symbol', () => {
  for (const scene of scenes) {
    for (const o of scene.objects) {
      assert.ok(o.nebenDe.includes(o.de), `${scene.id}: "${o.nebenDe}" doesn't contain "${o.de}"`);
      assert.ok(o.besideEn.includes(o.en), `${scene.id}: "${o.besideEn}" doesn't contain "${o.en}"`);
    }
  }
});

test('every building has a name of its own in both languages', () => {
  for (const lang of ['de', 'en']) {
    const names = scenes.map((scene) => sceneName(scene, lang));
    assert.ok(names.every((name) => name && name.length <= 22), `a name is missing or too long for the title: ${names}`);
    assert.equal(new Set(names).size, scenes.length);
  }
});

test('the island’s crowd can be told apart, whichever of them come together', () => {
  const crowd = Object.values(CROWD);
  for (const p of crowd) for (const key of ['name', 'roleDe', 'roleEn']) assert.ok(p[key], `${p.name}.${key}`);
  // Two letters are all a pencilled note has.
  assert.equal(new Set(crowd.map((p) => p.name.slice(0, 2))).size, crowd.length);
  assert.equal(new Set(crowd.map((p) => p.face.slice(0, 3).join())).size, crowd.length, 'two of them look alike');
  for (const raw of ISLAND) for (const key of raw.regulars) assert.ok(CROWD[key], `${raw.id}: ${key}`);
});

test('nobody can be at sea, and no room is counted there', () => {
  for (const scene of islandScenes) {
    const open = new Set(openCells(scene));
    scene.room.forEach((r, cell) => {
      if (scene.areas[r].closed) assert.ok(!open.has(cell), `${scene.id}: square ${cell}`);
    });
    assert.ok(scene.rooms.every((r) => !r.closed));
  }
});
