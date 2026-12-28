// The town the scenes stand in: the site plan on the home page (look A, 2026-12-22).
//
// Two sheets of the same town, `tall` for a phone and `wide` for a laptop, in units that are pixels
// at the sheet's own width. A building is its scene's real floor plan, turned a little and set down
// at `at`. Everything here is numbers and path strings: src/components/Town.svelte draws them, and
// tests/town.test.mjs keeps the labels on the sheet and the buildings off the roads and each other.

import { mulberry32 } from './generate.mjs';

/** @typedef {{x:number,y:number}} Point */

// `at`: the plan's corner, its size and its turn in degrees. `label`: the middle of the name's line.
const TALL = {
  w: 390,
  h: 1332,
  spots: {
    wendelstein: { at: [52, 100, 68, -7], label: [92, 198] },
    sternwarte: { at: [262, 62, 66, 9], label: [292, 168] },
    abendrot: { at: [32, 304, 88, 5], label: [76, 418] },
    mirabeau: { at: [250, 299, 92, -4], label: [296, 419] },
    steinhaus: { at: [149, 456, 92, 0], label: [195, 576] },
    kolibri: { at: [34, 648, 88, -6], label: [78, 788] },
    seebad: { at: [246, 648, 88, 5], label: [292, 762] },
    grandhotel: { at: [36, 864, 112, -3], label: [92, 1008] },
    bahnhof: { at: [240, 852, 112, 0], label: [296, 990] },
    nordwind: { at: [140, 1148, 84, -78], label: [195, 1290] },
  },
  hills: [
    { x: 86, y: 134, rx: 58, ry: 52, seed: 11 },
    { x: 295, y: 95, rx: 60, ry: 54, seed: 23 },
  ],
  roads: [
    [[-20, 238], [90, 243], [190, 258], [290, 272], [410, 280]],
    [[190, 258], [201, 310], [196, 370], [195, 424]],
    [[-20, 622], [90, 620], [195, 612], [300, 606], [410, 604]],
    [[-20, 1050], [100, 1052], [230, 1044], [410, 1040]],
  ],
  /** The railway, from far off the sheet to far off it: the train comes from somewhere. */
  rail: [[-420, 840], [-200, 839], [-20, 838], [80, 837], [180, 836], [290, 836], [410, 836], [600, 836], [810, 836]],
  square: [195, 428, 17],
  coast: [[-20, 1088], [60, 1076], [140, 1084], [220, 1086], [300, 1070], [410, 1078]],
  /** The corners that close the coast into the sea, far off the sheet. */
  shore: [[2400, 6000], [-2000, 6000]],
  waves: { x: [0, 390], y: [1100, 1318] },
  bay: [18, 1314],
  north: [352, 1282],
  sail: [[34, 1112], [84, 1104]],
  /** The ferry to the island (season 2): its middle, and whether it lies across the sheet; the pier; the line beside it. */
  ferry: { x: 322, y: 1164, across: false },
  pier: [350, 1066, 12, 156],
  quay: [328, 1238],
};

const WIDE = {
  w: 1200,
  h: 560,
  spots: {
    wendelstein: { at: [78, 70, 68, -7], label: [112, 168] },
    kolibri: { at: [308, 42, 88, -6], label: [352, 182] },
    sternwarte: { at: [560, 62, 66, 9], label: [593, 168] },
    abendrot: { at: [56, 330, 88, 5], label: [100, 444] },
    mirabeau: { at: [250, 328, 92, -4], label: [296, 448] },
    steinhaus: { at: [414, 354, 92, 0], label: [460, 474] },
    seebad: { at: [606, 340, 88, 5], label: [652, 454] },
    grandhotel: { at: [816, 336, 112, 3], label: [872, 482] },
    bahnhof: { at: [824, 54, 112, 90], label: [866, 196] },
    nordwind: { at: [1064, 214, 84, 8], label: [1102, 372] },
  },
  hills: [
    { x: 112, y: 104, rx: 60, ry: 54, seed: 11 },
    { x: 593, y: 95, rx: 60, ry: 52, seed: 23 },
  ],
  roads: [
    [[-20, 246], [150, 236], [340, 250], [520, 252], [680, 238], [756, 262], [766, 360], [752, 470], [760, 590]],
    [[190, 242], [200, 330], [190, 440], [198, 590]],
    [[550, 251], [556, 340], [546, 450], [552, 590]],
    [[758, 276], [840, 280], [916, 276]],
  ],
  rail: [[966, -420], [966, -200], [967, -20], [968, 100], [968, 220], [967, 340], [967, 460], [968, 580], [968, 800], [968, 1300]],
  square: [916, 276, 15],
  coast: [[1014, -20], [998, 80], [1012, 180], [1002, 300], [1018, 420], [1004, 590]],
  shore: [[7000, 1700], [7000, -900]],
  waves: { x: [1028, 1200], y: [24, 540] },
  bay: [1052, 552],
  north: [1168, 48],
  sail: [[1050, 72], [1118, 96]],
  ferry: { x: 1086, y: 492, across: true },
  pier: [1004, 516, 144, 12],
  quay: [1086, 460],
};

/** How far a building reaches past its plan: its terrace, its apron, the freighter's hull. */
const REACH = {
  wendelstein: 8, mirabeau: 10, abendrot: 15, steinhaus: 10, sternwarte: 20, kolibri: 9, seebad: 9, nordwind: 24, grandhotel: 14, bahnhof: 7,
};

const round = (v) => Math.round(v * 10) / 10;

/** A smooth line through a list of points: its path, and points along it. */
export function smooth(points) {
  const p = points.map(([x, y]) => ({ x, y }));
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  let d = `M${p[0].x} ${p[0].y}`;
  /** @type {Point[]} */
  const along = [p[0]];
  let from = p[0];
  for (let i = 1; i < p.length; i++) {
    const last = i === p.length - 1;
    const to = last ? p[i] : mid(p[i], p[i + 1]);
    const c = last ? mid(from, to) : p[i];
    d += `Q${round(c.x)} ${round(c.y)} ${round(to.x)} ${round(to.y)}`;
    for (let k = 1; k <= 12; k++) {
      const s = k / 12;
      const u = 1 - s;
      along.push({
        x: u * u * from.x + 2 * u * s * c.x + s * s * to.x,
        y: u * u * from.y + 2 * u * s * c.y + s * s * to.y,
      });
    }
    from = to;
  }
  return { d, along };
}

/** A contour line: an ellipse somebody drew by hand, the same way every time. */
export function contour(cx, cy, rx, ry, seed) {
  const random = mulberry32(seed);
  const n = 14;
  const p = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (random() - 0.5) * 0.18;
    return { x: cx + Math.cos(a) * rx * k, y: cy + Math.sin(a) * ry * k };
  });
  const mid = (a, b) => `${round((a.x + b.x) / 2)} ${round((a.y + b.y) / 2)}`;
  return `M${mid(p[n - 1], p[0])}${p.map((a, i) => `Q${round(a.x)} ${round(a.y)} ${mid(a, p[(i + 1) % n])}`).join('')}Z`;
}

/** The walls inside a scene's plan, drawn at a size. */
export function walls(scene, size) {
  const u = size / scene.n;
  let d = '';
  for (let r = 0; r < scene.n; r++) {
    for (let c = 0; c < scene.n; c++) {
      const cell = r * scene.n + c;
      if (c < scene.n - 1 && scene.room[cell] !== scene.room[cell + 1]) d += `M${round((c + 1) * u)} ${round(r * u)}v${round(u)}`;
      if (r < scene.n - 1 && scene.room[cell] !== scene.room[cell + scene.n]) d += `M${round(c * u)} ${round((r + 1) * u)}h${round(u)}`;
    }
  }
  return d;
}

/** Where a square of a building is on the sheet, its turn included. */
export function squareOnSheet([x, y, size, turn], n, cell) {
  const u = size / n;
  const c = size / 2;
  const dx = ((cell % n) + 0.5) * u - c;
  const dy = (Math.floor(cell / n) + 0.5) * u - c;
  const a = (turn * Math.PI) / 180;
  return { x: x + c + dx * Math.cos(a) - dy * Math.sin(a), y: y + c + dx * Math.sin(a) + dy * Math.cos(a) };
}

/** What a finger can hit: the building with whatever stands around it, down to its count. */
function hitBox(id, { at: [x, y, size, turn], label }, w) {
  // The wide sheet's lettering is larger.
  const half = w > 900 ? 80 : 62;
  const reach = REACH[id];
  let box = { x: x - reach, y: y - reach, w: size + 2 * reach, h: size + 2 * reach };
  if (id === 'seebad') box.w += 26;
  // The hull runs 1.36 plans ahead of the plan's corner and 1.5 behind it, along its own axis.
  if (id === 'nordwind') {
    const c = size / 2;
    const a = (turn * Math.PI) / 180;
    const corners = [[-0.28, -1.36], [1.28, -1.36], [1.28, 1.5], [-0.28, 1.5]].map(([px, py]) => {
      const dx = px * size - c;
      const dy = py * size - c;
      return [x + c + dx * Math.cos(a) - dy * Math.sin(a), y + c + dx * Math.sin(a) + dy * Math.cos(a)];
    });
    const xs = corners.map((k) => k[0]);
    const ys = corners.map((k) => k[1]);
    box = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  }
  // The name and the count under it belong to the building.
  const left = Math.max(2, Math.min(box.x, label[0] - half));
  const right = Math.min(w - 2, Math.max(box.x + box.w, label[0] + half));
  return { x: left, y: box.y, w: right - left, h: label[1] + 24 - box.y };
}

/**
 * A line that leaves the sheet goes on straight past its edge: a screen wider or taller than the
 * drawing shows more town, never the end of the paper.
 */
function runOn(line, points, { w, h }) {
  const out = ([x, y]) => (x < 0 ? [-2000, y] : x > w ? [2400, y] : y < 0 ? [x, -900] : [x, 1700]);
  const beyond = ([x, y]) => x < 0 || y < 0 || x > w || y > h;
  const first = points[0];
  const last = points[points.length - 1];
  let { d } = line;
  if (beyond(first)) d = `M${out(first).join(' ')}L${d.slice(1)}`;
  if (beyond(last)) d += `L${out(last).join(' ')}`;
  return { ...line, d };
}

function build(sheet) {
  const roads = sheet.roads.map((points) => runOn(smooth(points), points, sheet));
  const rail = runOn(smooth(sheet.rail), sheet.rail, sheet);
  const coast = runOn(smooth(sheet.coast), sheet.coast, sheet);
  const boxes = Object.fromEntries(Object.entries(sheet.spots).map(([id, spot]) => [id, hitBox(id, spot, sheet.w)]));
  const seaD = coast.d + sheet.shore.map(([x, y]) => `L${x} ${y}`).join('') + 'Z';

  const inBox = (x, y, m) => Object.values(boxes).some((b) => x > b.x - m && x < b.x + b.w + m && y > b.y - m && y < b.y + b.h + m);
  const near = (line, x, y, m) => line.some((p) => (p.x - x) ** 2 + (p.y - y) ** 2 < m * m);
  /** Out at sea: past the coast, whichever way this sheet's coast runs. */
  const tall = sheet.h > sheet.w;
  const atSea = (x, y) => {
    const p = coast.along.reduce((a, b) => (Math.abs((tall ? b.x - x : b.y - y)) < Math.abs((tall ? a.x - x : a.y - y)) ? b : a));
    return tall ? y > p.y - 14 : x > p.x - 14;
  };

  // Trees, thick on the hills and thin in town, never on a road, a building or the water.
  const random = mulberry32(7);
  const trees = [];
  for (let i = 0; i < (sheet.w * sheet.h) / 1100; i++) {
    const x = random() * sheet.w;
    const y = random() * sheet.h;
    const r = 3 + random() * 4.5;
    const chance = random();
    const hill = sheet.hills.some((h) => ((x - h.x) / (h.rx * 2.2)) ** 2 + ((y - h.y) / (h.ry * 2.2)) ** 2 < 1);
    if (chance > (hill ? 0.8 : 0.42)) continue;
    if (atSea(x, y) || inBox(x, y, r + 2) || roads.concat(rail).some((line) => near(line.along, x, y, 15 + r))) continue;
    if (sheet.square && near([{ x: sheet.square[0], y: sheet.square[1] }], x, y, 26 + r)) continue;
    if (trees.some((t) => (t.x - x) ** 2 + (t.y - y) ** 2 < (t.r + r + 1) ** 2)) continue;
    trees.push({ x: round(x), y: round(y), r: round(r) });
  }

  const waves = [];
  const count = Math.round(((sheet.waves.x[1] - sheet.waves.x[0]) * (sheet.waves.y[1] - sheet.waves.y[0])) / 5200);
  for (let i = 0; i < count; i++) {
    const x = sheet.waves.x[0] + ((i * 83) % (sheet.waves.x[1] - sheet.waves.x[0] - 30));
    const y = sheet.waves.y[0] + ((i + 0.5) / count) * (sheet.waves.y[1] - sheet.waves.y[0]);
    waves.push(`M${round(x)} ${round(y)}q7 -6 14 0t14 0`);
  }

  return {
    ...sheet, roads, rail, trees, boxes, sea: seaD, coastD: coast.d, waves: waves.join(''),
    contours: sheet.hills.flatMap((h) => [0, 1, 2, 3, 4].map((i) => contour(h.x, h.y, h.rx + i * 20, h.ry + i * 16, h.seed))),
  };
}

export const town = { tall: build(TALL), wide: build(WIDE) };
