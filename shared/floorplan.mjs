// The drawing of a scene's plan, as paths: rooms, walls, windows, the lines between the squares.
// One square is 100 units. src/components/Floor.svelte draws it.

const U = 100;

/** Each room as one path of its squares. */
export function roomPaths(scene) {
  return scene.areas.map((_, r) => {
    let d = '';
    scene.room.forEach((room, cell) => {
      if (room === r) d += `M${(cell % scene.n) * U} ${Math.floor(cell / scene.n) * U}h${U}v${U}h${-U}z`;
    });
    return d;
  });
}

/**
 * The walls between rooms, joined into runs so a corner has no seam. Where the ground ends (the sea, a rock)
 * there's a shoreline instead: `shore` asks for those.
 */
export function innerWalls(scene, shore = false) {
  const { n } = scene;
  const closed = (r) => !!scene.areas[r].closed;
  // Two squares differ where a line of the kind asked for runs between them.
  const parts = (a, b) => scene.room[a] !== scene.room[b] && (closed(scene.room[a]) || closed(scene.room[b])) === shore;
  let d = '';
  for (let k = 1; k < n; k++) {
    let across = -1;
    let down = -1;
    for (let i = 0; i <= n; i++) {
      const h = i < n && parts((k - 1) * n + i, k * n + i);
      const v = i < n && parts(i * n + k - 1, i * n + k);
      if (h && across < 0) across = i;
      if (!h && across >= 0) {
        d += `M${across * U} ${k * U}H${i * U}`;
        across = -1;
      }
      if (v && down < 0) down = i;
      if (!v && down >= 0) {
        d += `M${k * U} ${down * U}V${i * U}`;
        down = -1;
      }
    }
  }
  return d;
}

/** The lines between squares of the same room: what a row and a column are read by. */
export function squareLines(scene) {
  const { n, areas } = scene;
  // Nobody can be out there, so nothing is counted there either.
  const room = scene.room.map((r, cell) => (areas[r].closed ? -1 - cell : r));
  let d = '';
  for (let cell = 0; cell < n * n; cell++) {
    const x = (cell % n) * U;
    const y = Math.floor(cell / n) * U;
    if (cell % n < n - 1 && room[cell] === room[cell + 1]) d += `M${x + U} ${y}v${U}`;
    if (cell < n * (n - 1) && room[cell] === room[cell + n]) d += `M${x} ${y + U}h${U}`;
  }
  return d;
}

/**
 * Windows in the outer walls: one in the middle of every stretch a room has along a side, if the
 * stretch is two squares or longer. A terrace or a courtyard has none.
 * @returns {{x:number,y:number,length:number,upright:boolean}[]}
 */
export function windows(scene) {
  const { n, room } = scene;
  const list = [];
  const sides = [
    { at: (i) => i, upright: false, line: 0 },
    { at: (i) => (n - 1) * n + i, upright: false, line: n * U },
    { at: (i) => i * n, upright: true, line: 0 },
    { at: (i) => i * n + n - 1, upright: true, line: n * U },
  ];
  for (const side of sides) {
    let start = 0;
    for (let i = 1; i <= n; i++) {
      if (i < n && room[side.at(i)] === room[side.at(start)]) continue;
      const run = i - start;
      if (run >= 2 && !scene.areas[room[side.at(start)]].outside) {
        const length = Math.min(160, (run - 0.9) * U);
        const from = ((start + i) / 2) * U - length / 2;
        list.push({ x: side.upright ? side.line : from, y: side.upright ? from : side.line, length, upright: side.upright });
      }
      start = i;
    }
  }
  return list;
}
