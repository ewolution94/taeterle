// Santa Limonia, the island of season 2, as a map: what town.mjs is for the town. Two sheets again, `tall`
// for a phone and `wide` for a laptop. The ferry comes in at the top of the tall one and at the left of the
// wide one, because it left the town at the bottom and at the right (src/components/Home.svelte).
//
// Ten places. One that has a scene (shared/island.mjs) is drawn from its plan; the others are staked out:
// a square of string where they'll stand.

import { mulberry32 } from './generate.mjs';
import { contour, smooth } from './town.mjs';

/** What each place is called and how large its plan is, in the order the map is walked. */
export const PLACES = {
  strand: { n: 8, de: 'Strand Cala Dorada', en: 'Cala Dorada Beach' },
  markt: { n: 7, de: 'Fischmarkt', en: 'Fish Market' },
  minigolf: { n: 7, de: 'Minigolf Korsar', en: 'Corsair Mini Golf' },
  flughafen: { n: 9, de: 'Inselflughafen', en: 'Island Airport' },
  weingut: { n: 8, de: 'Weingut Montefico', en: 'Montefico Winery' },
  camping: { n: 8, de: 'Camping Pinienhain', en: 'Pine Grove Camping' },
  resort: { n: 9, de: 'Club Bella Vista', en: 'Club Bella Vista' },
  strandbar: { n: 6, de: 'Bar Calypso', en: 'Calypso Bar' },
  leuchtturm: { n: 6, de: 'Leuchtturm', en: 'Lighthouse' },
  yacht: { n: 7, de: 'Yacht Fortuna II', en: 'Yacht Fortuna II' },
};

const TALL = {
  w: 390,
  h: 1400,
  spots: {
    strand: { at: [40, 262, 104, -4], label: [118, 392] },
    markt: { at: [252, 256, 84, 5], label: [294, 368] },
    minigolf: { at: [46, 452, 84, -6], label: [92, 562] },
    flughafen: { at: [238, 432, 112, 3], label: [292, 570] },
    weingut: { at: [92, 612, 96, -2], label: [140, 732] },
    camping: { at: [36, 782, 98, -5], label: [92, 908] },
    resort: { at: [234, 768, 112, 2], label: [290, 904] },
    strandbar: { at: [54, 962, 74, 6], label: [94, 1062] },
    leuchtturm: { at: [268, 1050, 70, 6], label: [302, 1148] },
    yacht: { at: [100, 1222, 80, -78], label: [146, 1346] },
  },
  coast: [
    [196, 204], [110, 208], [46, 230], [14, 286], [18, 346], [42, 372], [24, 408], [8, 440], [8, 540], [20, 660], [6, 790], [14, 930], [30, 1050],
    [104, 1112], [196, 1136], [236, 1196], [306, 1216], [368, 1170], [382, 1070], [372, 940], [386, 800], [374, 670], [386, 540], [376, 420], [384, 300], [346, 232], [276, 208],
  ],
  hills: [{ x: 140, y: 662, rx: 78, ry: 66, seed: 17 }],
  paths: [
    [[196, 200], [196, 300], [190, 400], [190, 500], [194, 590], [226, 636], [226, 716], [192, 772], [186, 860], [190, 960], [204, 1020], [234, 1066]],
    [[190, 420], [160, 428], [132, 440]],
  ],
  ferry: { x: 162, y: 138, across: false },
  pier: [190, 74, 12, 138],
  quay: [288, 158],
  waves: [[0, 390, 90, 180], [0, 390, 1236, 1384]],
  north: [350, 1340],
};

const WIDE = {
  w: 1200,
  h: 560,
  spots: {
    strand: { at: [204, 84, 104, -4], label: [276, 216] },
    minigolf: { at: [390, 66, 84, 5], label: [432, 178] },
    weingut: { at: [548, 60, 98, -3], label: [597, 188] },
    flughafen: { at: [722, 64, 112, 3], label: [778, 206] },
    leuchtturm: { at: [972, 78, 70, 8], label: [1006, 180] },
    markt: { at: [222, 336, 84, 4], label: [264, 450] },
    camping: { at: [396, 338, 98, -5], label: [446, 466] },
    resort: { at: [578, 330, 112, 2], label: [634, 472] },
    strandbar: { at: [798, 350, 74, -5], label: [836, 454] },
    yacht: { at: [1056, 322, 80, 10], label: [1094, 472] },
  },
  coast: [
    [154, 306], [164, 262], [192, 236], [204, 208], [176, 180], [174, 128], [214, 62], [330, 26], [500, 30], [680, 18], [860, 32], [1000, 34], [1082, 82], [1086, 162], [1040, 226],
    [1000, 300], [966, 400], [944, 494], [820, 520], [660, 536], [500, 520], [350, 538], [220, 512], [168, 420],
  ],
  hills: [{ x: 597, y: 108, rx: 82, ry: 58, seed: 17 }],
  paths: [
    [[152, 300], [260, 268], [420, 256], [600, 262], [760, 256], [900, 250], [984, 216]],
    [[356, 262], [360, 330], [356, 400]],
    [[748, 257], [738, 330], [744, 400]],
  ],
  ferry: { x: 86, y: 268, across: true },
  pier: [22, 294, 140, 12],
  quay: [84, 332],
  waves: [[20, 140, 90, 230], [20, 140, 370, 530], [1000, 1180, 500, 548], [1110, 1190, 60, 250]],
  north: [1160, 48],
};

const round = (v) => Math.round(v * 10) / 10;

/** A closed smooth line through a list of points, and points along it. */
function loop(points) {
  const last = points[points.length - 1];
  const start = [(last[0] + points[0][0]) / 2, (last[1] + points[0][1]) / 2];
  let d = `M${round(start[0])} ${round(start[1])}`;
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    d += `Q${p[0]} ${p[1]} ${round((p[0] + q[0]) / 2)} ${round((p[1] + q[1]) / 2)}`;
  });
  return `${d}Z`;
}

/** Is the point on land? Counted against the coast's own corners, which is close enough for a tree. */
export function onLand(points, x, y) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** What a finger can hit: the building down to its count, as in town.mjs. */
function hitBox(id, { at: [x, y, size], label }, w) {
  const half = w > 900 ? 78 : 60;
  const reach = id === 'yacht' ? 34 : 8;
  const left = Math.max(2, Math.min(x - reach, label[0] - half));
  const right = Math.min(w - 2, Math.max(x + size + reach, label[0] + half));
  return { x: left, y: y - reach, w: right - left, h: label[1] + 24 - y + reach };
}

function build(sheet) {
  const paths = sheet.paths.map(smooth);
  const boxes = Object.fromEntries(Object.entries(sheet.spots).map(([id, spot]) => [id, hitBox(id, spot, sheet.w)]));
  const random = mulberry32(29);
  const trees = [];
  for (let i = 0; i < (sheet.w * sheet.h) / 620; i++) {
    const x = random() * sheet.w;
    const y = random() * sheet.h;
    const r = 3.4 + random() * 3.6;
    const kind = random() < 0.4 ? 'palm' : 'pine';
    if (![[0, 0], [16, 0], [-16, 0], [0, 16], [0, -16]].every(([dx, dy]) => onLand(sheet.coast, x + dx, y + dy))) continue;
    if (Object.values(boxes).some((b) => x > b.x - r && x < b.x + b.w + r && y > b.y - r && y < b.y + b.h + r)) continue;
    if (paths.some((p) => p.along.some((q) => (q.x - x) ** 2 + (q.y - y) ** 2 < (12 + r) ** 2))) continue;
    if (trees.some((t) => (t.x - x) ** 2 + (t.y - y) ** 2 < (t.r + r + 4) ** 2)) continue;
    trees.push({ x: round(x), y: round(y), r: round(r), kind });
  }
  const waves = sheet.waves.flatMap(([x0, x1, y0, y1]) =>
    Array.from({ length: Math.round(((x1 - x0) * (y1 - y0)) / 4200) }, (_, i, all = Math.round(((x1 - x0) * (y1 - y0)) / 4200)) =>
      [round(x0 + ((i * 83) % Math.max(1, x1 - x0 - 30))), round(y0 + ((i + 0.5) / all) * (y1 - y0))]),
  )
    // None through the yacht or its name.
    .filter(([x, y]) => !Object.values(boxes).some((b) => x + 28 > b.x && x < b.x + b.w && y + 6 > b.y && y - 6 < b.y + b.h))
    .map(([x, y]) => `M${x} ${y}q7 -6 14 0t14 0`);
  return {
    ...sheet, paths, boxes, trees, land: loop(sheet.coast), waves: waves.join(''),
    contours: sheet.hills.flatMap((h) => [0, 1, 2, 3].map((i) => contour(h.x, h.y, h.rx * (1 - i * 0.2), h.ry * (1 - i * 0.2), h.seed))),
  };
}

export const isle = { tall: build(TALL), wide: build(WIDE) };
