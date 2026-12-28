// The furniture, drawn as a floor plan draws it: from above, in ink over a flat colour.
//
// Each glyph is a list of shapes in a 24 × 24 box. The same drawing stands on the plan at about
// 40 px on a phone and in a statement at about 17, so what has to come across is the *footprint*
// and the colour: a stove is a square with four rings, a bench is a slatted bar, a piano is a black
// lid with a white keyboard. Anything finer disappears.

/** What a thing is made of; `f` on a shape fills it, and a shape without one is only ink. */
export const PAINT = {
  wood: '#d2a469',
  dark: '#93643f',
  pale: '#f3e7cd',
  white: '#fdfbf5',
  steel: '#c5ced3',
  stone: '#d3cec1',
  black: '#363b42',
  red: '#bb4632',
  brass: '#e3bb55',
  green: '#86a366',
  blue: '#6fa0bd',
  ice: '#cfe6ec',
  fire: '#ec8f45',
  plum: '#96536c',
} as const;

type Paint = { f?: keyof typeof PAINT };
export type Shape = Paint &
  (
    | { r: [number, number, number, number]; rx?: number }
    | { c: [number, number, number] }
    | { l: [number, number, number, number] }
    | { p: string }
  );

/** Every icon a scene may name (shared/scenes.mjs); tests/glyphs.test.mjs checks none is missing. */
export const GLYPHS: Record<string, Shape[]> = {
  // A grand piano: the lid's curve, the straight keyboard edge, the stool.
  piano: [{ p: 'M3 16 V7 q0-4.5 5-4.5 h5 q8 0 8 7.5 q0 6-6 6 Z', f: 'black' }, { r: [3, 13, 12.5, 4.4], f: 'white' }, { p: 'M6 13 v2.4 M9 13 v2.4 M12 13 v2.4' }, { r: [6, 19, 6.5, 3], rx: 1, f: 'red' }],
  // A bar counter: the run of the top, three stools along it.
  bar: [{ r: [1.5, 5, 21, 8], rx: 1.5, f: 'dark' }, { l: [1.5, 9.5, 22.5, 9.5] }, { c: [6, 17.6, 2.3], f: 'red' }, { c: [12, 17.6, 2.3], f: 'red' }, { c: [18, 17.6, 2.3], f: 'red' }],
  ice: [{ c: [12, 12, 9], f: 'steel' }, { c: [12, 12, 6.8], f: 'ice' }, { r: [8, 8.4, 4, 4], rx: 0.6, f: 'white' }, { r: [12.4, 11.6, 4, 4], rx: 0.6, f: 'white' }],
  stove: [{ r: [2.5, 2.5, 19, 19], rx: 1.5, f: 'white' }, { c: [8, 8, 3.2], f: 'black' }, { c: [16, 8, 3.2], f: 'fire' }, { c: [8, 16, 3.2], f: 'black' }, { c: [16, 16, 3.2], f: 'black' }],
  books: [{ r: [1.5, 6.5, 21, 11], rx: 0.5, f: 'dark' }, { r: [3.4, 8.4, 3, 7.2], f: 'red' }, { r: [6.4, 8.4, 2.6, 7.2], f: 'pale' }, { r: [9, 8.4, 3.4, 7.2], f: 'green' }, { r: [12.4, 8.4, 2.6, 7.2], f: 'brass' }, { r: [15, 8.4, 3, 7.2], f: 'blue' }, { r: [18, 8.4, 2.6, 7.2], f: 'pale' }],
  fountain: [{ c: [12, 12, 10], f: 'stone' }, { c: [12, 12, 7.6], f: 'blue' }, { c: [12, 12, 4], f: 'ice' }, { c: [12, 12, 1.4], f: 'white' }],
  fridge: [{ r: [3, 2, 18, 20], rx: 1.5, f: 'steel' }, { l: [3, 9, 21, 9] }, { l: [17.5, 4.5, 17.5, 6.8] }, { l: [17.5, 11.4, 17.5, 15] }, { p: 'M7 13 v5 M4.9 14.2 l4.2 2.6 M9.1 14.2 l-4.2 2.6' }],
  fireplace: [{ r: [2, 3.5, 20, 15], rx: 1, f: 'red' }, { r: [5.5, 7, 13, 11.5], f: 'black' }, { p: 'M8 18 q-1-4 2-6 q0 2 1.5 2 q-0.5-3 2-5 q0 3 2 4.5 q1.5 2 0.5 4.5 Z', f: 'fire' }, { r: [1.5, 18.5, 21, 2.6], f: 'stone' }],
  clock: [{ c: [12, 12, 10], f: 'dark' }, { c: [12, 12, 7.4], f: 'white' }, { l: [12, 12, 12, 7] }, { l: [12, 12, 15.5, 13.6] }],
  table: [{ r: [2.4, 2.6, 4.6, 3.8], rx: 1.2, f: 'red' }, { r: [9.7, 2.6, 4.6, 3.8], rx: 1.2, f: 'red' }, { r: [17, 2.6, 4.6, 3.8], rx: 1.2, f: 'red' }, { r: [2.4, 17.6, 4.6, 3.8], rx: 1.2, f: 'red' }, { r: [9.7, 17.6, 4.6, 3.8], rx: 1.2, f: 'red' }, { r: [17, 17.6, 4.6, 3.8], rx: 1.2, f: 'red' }, { r: [1.5, 6, 21, 12], rx: 1.5, f: 'wood' }, { c: [12, 12, 2.4], f: 'white' }],
  plant: [{ c: [12, 12, 4.8], f: 'red' }, { p: 'M12 12 q-4.6-4 -1.6-10.4 q4.6 3.6 1.6 10.4 Z M12 12 q-0.4-6 6.6-8 q1.2 6 -6.6 8 Z M12 12 q4.4-3.8 10.4-0.6 q-3.8 4.8 -10.4 0.6 Z M12 12 q6 0.6 7.4 7.4 q-6 1 -7.4 -7.4 Z M12 12 q3.4 5 0 10.4 q-4.4-4 0 -10.4 Z M12 12 q-1 6 -7.8 7.2 q-0.6-6 7.8 -7.2 Z M12 12 q-4.6 3.6 -10.4 0.2 q4-4.6 10.4 -0.2 Z M12 12 q-6-0.8 -7.2 -7.4 q6-0.8 7.2 7.4 Z', f: 'green' }],
  desk: [{ r: [1.5, 3.5, 21, 10.5], rx: 1, f: 'wood' }, { r: [5, 5.6, 6, 5.6], f: 'white' }, { l: [6.4, 7.6, 9.6, 7.6] }, { l: [6.4, 9.4, 9.6, 9.4] }, { c: [18, 7.6, 2], f: 'brass' }, { r: [8, 16, 8, 5.6], rx: 2.4, f: 'green' }],
  safe: [{ r: [2.5, 2.5, 19, 19], rx: 1.5, f: 'black' }, { r: [5, 5, 14, 14], rx: 1, f: 'steel' }, { c: [12, 12, 4], f: 'brass' }, { p: 'M12 6.8 V17.2 M6.8 12 H17.2' }],
  mirror: [{ r: [1.5, 11, 21, 8], rx: 1, f: 'plum' }, { r: [3.5, 4, 17, 7], rx: 3.4, f: 'ice' }, { p: 'M8 5.6 l-2 3.8 M12 5.6 l-2 3.8' }, { c: [7, 15, 1.4], f: 'brass' }, { r: [13, 13.4, 5, 3], f: 'white' }],
  curtain: [{ p: 'M2 5 h20 v12 q-2 4 -4 0 q-2 4 -4 0 q-2 4 -4 0 q-2 4 -4 0 q-2 4 -4 0 Z', f: 'red' }, { p: 'M6 6 v11 M10 6 v11 M14 6 v11 M18 6 v11' }, { r: [1.2, 3, 21.6, 3], rx: 1.4, f: 'brass' }],
  lamp: [{ p: 'M12 0.8 V4 M12 20 v3.2 M0.8 12 H4 M20 12 h3.2 M4.1 4.1 l2.2 2.2 M17.7 17.7 l2.2 2.2 M19.9 4.1 l-2.2 2.2 M6.3 17.7 l-2.2 2.2' }, { c: [12, 12, 6.6], f: 'brass' }, { c: [12, 12, 3], f: 'white' }],
  ticket: [{ r: [1.5, 5, 21, 14], rx: 1, f: 'red' }, { r: [4.5, 8, 15, 5], f: 'ice' }, { r: [8, 15, 8, 2.6], f: 'white' }, { l: [12, 8, 12, 13] }],
  bench: [{ r: [1.5, 6.5, 21, 3], rx: 0.8, f: 'wood' }, { r: [1.5, 10.5, 21, 3], rx: 0.8, f: 'wood' }, { r: [1.5, 14.5, 21, 3], rx: 0.8, f: 'wood' }, { l: [5.4, 5.2, 5.4, 18.8] }, { l: [18.6, 5.2, 18.6, 18.8] }],
  harp: [{ p: 'M5 21 L5 4 q4.5-3 8 1 q3 3.6 7.4 2.4 L9 21 Z', f: 'brass' }, { p: 'M7.6 18 L8 7.2 q3-1 5 1.4 q1.6 1.8 3.6 1.4 Z', f: 'white' }, { p: 'M10 15 V7.6 M12.6 12.6 V9' }, { r: [3.4, 19.6, 8, 2.8], rx: 1, f: 'dark' }],
  trunk: [{ r: [1.8, 5, 20.4, 14], rx: 1.4, f: 'dark' }, { r: [5.4, 5, 2.6, 14], f: 'brass' }, { r: [16, 5, 2.6, 14], f: 'brass' }, { l: [1.8, 12, 22.2, 12] }, { r: [10.4, 10.4, 3.2, 3.4], f: 'steel' }],
  rail: [{ r: [3, 5.5, 3.2, 13], rx: 1.4, f: 'red' }, { r: [6.9, 5.5, 3.2, 13], rx: 1.4, f: 'blue' }, { r: [10.8, 5.5, 3.2, 13], rx: 1.4, f: 'brass' }, { r: [14.7, 5.5, 3.2, 13], rx: 1.4, f: 'plum' }, { r: [18.2, 5.5, 3, 13], rx: 1.4, f: 'green' }, { l: [1, 12, 23, 12] }],
  statue: [{ r: [3, 3, 18, 18], rx: 1, f: 'stone' }, { p: 'M5.6 17 q0-6 6.4-6 t6.4 6 Z', f: 'white' }, { c: [12, 9, 3.8], f: 'white' }],
  column: [{ r: [2.8, 2.8, 18.4, 18.4], f: 'stone' }, { c: [12, 12, 7.4], f: 'white' }, { c: [12, 12, 4.8] }],
  painting: [{ r: [2, 3.6, 20, 16.8], f: 'brass' }, { r: [4.6, 6.2, 14.8, 11.6], f: 'ice' }, { p: 'M4.6 17.8 l4.6-6 l3.4 3.8 l2.8-3 l4 5.2 Z', f: 'green' }, { c: [15.8, 9.2, 1.5], f: 'red' }],
  till: [{ r: [1.5, 8.5, 21, 11], rx: 1, f: 'wood' }, { r: [6, 3.5, 12, 11], rx: 1, f: 'steel' }, { r: [8, 5.2, 8, 3], f: 'green' }, { p: 'M8.6 10.4 h1 M11.5 10.4 h1 M14.4 10.4 h1 M8.6 12.4 h1 M11.5 12.4 h1 M14.4 12.4 h1' }],
  shelf: [{ r: [1.5, 5.5, 21, 13], f: 'steel' }, { r: [3.4, 7.4, 4.2, 9.2], f: 'pale' }, { r: [7.6, 7.4, 4.2, 9.2], f: 'wood' }, { r: [11.8, 7.4, 4.2, 9.2], f: 'pale' }, { r: [16, 7.4, 4.4, 9.2], f: 'wood' }, { p: 'M4.6 10 h1.8 M8.8 10 h1.8 M13 10 h1.8 M17.3 10 h1.8' }],
  locker: [{ r: [2.5, 2.5, 19, 19], rx: 1, f: 'blue' }, { p: 'M8.8 2.5 v19 M15.2 2.5 v19' }, { p: 'M4.4 5.4 h2.4 M4.4 7.2 h2.4 M10.8 5.4 h2.4 M10.8 7.2 h2.4 M17.2 5.4 h2.4 M17.2 7.2 h2.4' }, { p: 'M7.2 12 v2 M13.6 12 v2 M20 12 v2' }],
  ladder: [{ r: [5, 1.8, 2.8, 20.4], rx: 1.2, f: 'steel' }, { r: [16.2, 1.8, 2.8, 20.4], rx: 1.2, f: 'steel' }, { r: [7.8, 4.4, 8.4, 2.4], f: 'white' }, { r: [7.8, 8.8, 8.4, 2.4], f: 'white' }, { r: [7.8, 13.2, 8.4, 2.4], f: 'white' }, { r: [7.8, 17.6, 8.4, 2.4], f: 'white' }],
  wheel: [{ p: 'M12 1 V23 M1 12 H23 M4.2 4.2 L19.8 19.8 M19.8 4.2 L4.2 19.8' }, { c: [12, 12, 8], f: 'wood' }, { c: [12, 12, 5.4], f: 'pale' }, { p: 'M12 6.6 V17.4 M6.6 12 H17.4 M8.2 8.2 l7.6 7.6 M15.8 8.2 l-7.6 7.6' }, { c: [12, 12, 2.2], f: 'brass' }],
  crate: [{ r: [2.5, 2.5, 19, 19], rx: 1, f: 'wood' }, { p: 'M5.5 5.5 L18.5 18.5 M18.5 5.5 L5.5 18.5' }, { r: [5.5, 5.5, 13, 13] }],
  bed: [{ r: [3.5, 1.8, 17, 20.4], rx: 1.6, f: 'dark' }, { r: [5, 3.2, 14, 17.6], rx: 1, f: 'white' }, { r: [6.8, 4.4, 10.4, 4], rx: 1.6, f: 'ice' }, { r: [5, 10, 14, 10.8], rx: 1, f: 'red' }, { l: [5, 12.6, 19, 12.6] }],
  telescope: [{ c: [10.5, 14, 8], f: 'black' }, { c: [10.5, 14, 5.6], f: 'steel' }, { p: 'M8 13.4 L17.6 2.2 L22 6 L12.4 17.2 Z', f: 'white' }, { p: 'M16.2 3.8 l4.4 3.8' }, { c: [10.4, 15, 1.6], f: 'brass' }],
  // The grand hotel. A long table with the dishes on it.
  buffet: [{ r: [1.5, 6, 21, 12], rx: 1, f: 'white' }, { c: [6.2, 12, 3], f: 'steel' }, { c: [12.4, 9.6, 2], f: 'red' }, { c: [12.4, 14.6, 2], f: 'green' }, { r: [16, 8.6, 4.6, 6.8], rx: 1.2, f: 'brass' }],
  // The desk with its bell, the key rack behind it.
  reception: [{ r: [3, 2.6, 18, 5.6], rx: 0.6, f: 'dark' }, { p: 'M6.4 4.6 v1.8 M10.2 4.6 v1.8 M13.8 4.6 v1.8 M17.6 4.6 v1.8' }, { p: 'M1.5 12 h21 v8.4 h-4.6 v-3.4 h-11.8 v3.4 h-4.6 Z', f: 'wood' }, { c: [12, 14.4, 1.7], f: 'brass' }],
  sofa: [{ r: [1.5, 4.5, 21, 15], rx: 3, f: 'plum' }, { r: [5, 9, 7, 9], rx: 1, f: 'pale' }, { r: [12, 9, 7, 9], rx: 1, f: 'pale' }],
  // The cloth with its squares, the wheel at one end.
  roulette: [{ r: [1.5, 5, 21, 14], rx: 3, f: 'green' }, { c: [8, 12, 5], f: 'dark' }, { c: [8, 12, 2.8], f: 'red' }, { c: [8, 12, 0.9], f: 'white' }, { r: [15, 7.6, 2.7, 4.2], f: 'red' }, { r: [17.7, 7.6, 2.7, 4.2], f: 'black' }, { r: [15, 11.8, 2.7, 4.2], f: 'black' }, { r: [17.7, 11.8, 2.7, 4.2], f: 'red' }],
  // A round cage from above, a bird on its perch.
  aviary: [{ c: [12, 12, 10], f: 'pale' }, { p: 'M12 2 V22 M2 12 H22 M5 5 L19 19 M19 5 L5 19' }, { p: 'M7.4 13.4 q1-5 5.6-4.4 q2 0.2 2.6 2 l2.4 0.8 l-2.4 0.9 q-1 3.4 -4.6 3.2 q-2.4 0 -5.2 1.8 Z', f: 'red' }],
  linen: [{ r: [2, 4, 20, 14], rx: 1.4, f: 'steel' }, { p: 'M4 6 h16 v10 H4 Z', f: 'white' }, { p: 'M4 11 q4-3.4 8 0 t8 0 M8 6 q1.6 3 0 4 M15 16 q-1.6-3 0-4' }, { c: [5.6, 20, 1.7], f: 'black' }, { c: [18.4, 20, 1.7], f: 'black' }],
  boiler: [{ c: [12, 12, 10], f: 'fire' }, { c: [12, 12, 7.2], f: 'ice' }, { c: [9.4, 10, 1.8], f: 'white' }, { c: [14, 13.4, 2.2], f: 'white' }, { c: [10, 15.2, 1.2], f: 'white' }],
  lounger: [{ r: [6, 1.6, 12, 20.8], rx: 1.8, f: 'wood' }, { r: [7.6, 7.6, 8.8, 13.2], f: 'white' }, { p: 'M7.6 11 h8.8 M7.6 14.4 h8.8 M7.6 17.8 h8.8' }, { r: [7.8, 3.2, 8.4, 3.6], rx: 1.2, f: 'blue' }],
  // The station.
  luggage: [{ r: [1.5, 5.5, 18, 13], rx: 1, f: 'steel' }, { r: [3.4, 7.2, 6.4, 9.6], rx: 0.8, f: 'dark' }, { r: [11, 7.2, 6.6, 4.4], rx: 0.8, f: 'red' }, { r: [11, 12.4, 6.6, 4.4], rx: 0.8, f: 'green' }, { p: 'M19.5 8 h3 v8 h-3' }],
  levers: [{ r: [1.5, 13, 21, 7], rx: 1, f: 'steel' }, { r: [3.4, 3.6, 2.6, 12.4], rx: 1.2, f: 'red' }, { r: [8.2, 3.6, 2.6, 12.4], rx: 1.2, f: 'blue' }, { r: [13, 6.6, 2.6, 9.4], rx: 1.2, f: 'red' }, { r: [17.8, 3.6, 2.6, 12.4], rx: 1.2, f: 'brass' }],
  coffee: [{ r: [2, 3.5, 20, 12], rx: 1.4, f: 'steel' }, { r: [4.4, 5.6, 15.2, 3.4], f: 'red' }, { c: [7.6, 12.2, 1.5], f: 'black' }, { c: [16.4, 12.2, 1.5], f: 'black' }, { c: [7.6, 19, 2.6], f: 'white' }, { c: [16.4, 19, 2.6], f: 'white' }, { c: [16.4, 19, 1.1], f: 'dark' }, { c: [7.6, 19, 1.1], f: 'dark' }],
  cake: [{ r: [1.5, 5, 21, 14], rx: 1.4, f: 'ice' }, { c: [7.6, 12, 4.3], f: 'plum' }, { p: 'M7.6 12 L11.9 12 A4.3 4.3 0 0 1 9.8 15.7 Z', f: 'white' }, { c: [16.8, 12, 3.6], f: 'brass' }, { c: [16.8, 12, 1.2], f: 'red' }],
  oven: [{ r: [2.5, 2.5, 19, 19], rx: 1, f: 'green' }, { p: 'M2.5 8.8 h19 M2.5 15.2 h19 M8.8 2.5 v19 M15.2 2.5 v19' }, { c: [12, 12, 3.6], f: 'fire' }],
  letterbox: [{ r: [3.5, 3, 17, 18], rx: 2.4, f: 'brass' }, { r: [6.6, 7, 10.8, 2.8], rx: 1.2, f: 'black' }, { p: 'M8 13.4 h8 v5 h-8 Z', f: 'white' }, { p: 'M8 13.4 l4 3 l4 -3' }],
  // What somebody can be on (SEATS in shared/clues.mjs): drawn to show round a face.
  chair: [{ p: 'M4.6 20 l-2.4 2.4 M19.4 20 l2.4 2.4' }, { r: [3.4, 5, 17.2, 16.4], rx: 4, f: 'wood' }, { r: [6.4, 8.4, 11.2, 10.2], rx: 3, f: 'red' }, { p: 'M1.8 7.6 q0-5.6 5-5.6 h10.4 q5 0 5 5.6 h-3.6 q0-2-2-2 h-9.2 q-2 0-2 2 Z', f: 'dark' }],
  armchair: [{ r: [2, 2.5, 20, 19], rx: 4.5, f: 'blue' }, { r: [6.4, 7.6, 11.2, 13.9], rx: 2, f: 'ice' }],
  cot: [{ r: [4.6, 1.5, 14.8, 21], rx: 1.4, f: 'green' }, { r: [6.6, 3, 10.8, 4.8], rx: 1.8, f: 'white' }, { p: 'M4.6 11 h14.8 M2.8 5 h1.8 M19.4 5 h1.8 M2.8 19 h1.8 M19.4 19 h1.8' }],
  rug: [{ p: 'M2.4 5.4 h-1.8 M2.4 8.7 h-1.8 M2.4 12 h-1.8 M2.4 15.3 h-1.8 M2.4 18.6 h-1.8 M21.6 5.4 h1.8 M21.6 8.7 h1.8 M21.6 12 h1.8 M21.6 15.3 h1.8 M21.6 18.6 h1.8' }, { r: [2.4, 3.6, 19.2, 16.8], f: 'red' }, { r: [5, 6.2, 14, 11.6], f: 'pale' }, { p: 'M12 8 l4.6 4 l-4.6 4 l-4.6-4 Z', f: 'plum' }],
  towel: [{ r: [4.6, 1.6, 14.8, 20.8], rx: 1, f: 'white' }, { r: [4.6, 4.4, 14.8, 3], f: 'brass' }, { r: [4.6, 10.5, 14.8, 3], f: 'brass' }, { r: [4.6, 16.6, 14.8, 3], f: 'brass' }],
  // The island's beach. The shower's head over its tray.
  shower: [{ r: [2.5, 2.5, 19, 19], rx: 2, f: 'white' }, { c: [12, 12, 6.4], f: 'steel' }, { p: 'M12 8.4 v0.1 M9 10.2 v0.1 M15 10.2 v0.1 M9 13.8 v0.1 M15 13.8 v0.1 M12 15.6 v0.1 M12 12 v0.1' }, { p: 'M12 5.6 V2.5' }],
  // Two floats, two seats, the paddle between them.
  pedalo: [{ r: [2.4, 1.6, 5.4, 20.8], rx: 2.7, f: 'red' }, { r: [16.2, 1.6, 5.4, 20.8], rx: 2.7, f: 'red' }, { r: [6, 6, 12, 11], rx: 1, f: 'white' }, { r: [7.4, 10.4, 4, 4.8], rx: 1.2, f: 'blue' }, { r: [12.6, 10.4, 4, 4.8], rx: 1.2, f: 'blue' }, { r: [8.6, 18.2, 6.8, 3], rx: 0.8, f: 'steel' }],
  // Three boards side by side in their rack.
  surf: [{ p: 'M5 1.6 q3.4 4 3.2 10.6 q-0.2 6.4-3.2 10.2 q-3-3.8-3.2-10.2 q-0.2-6.6 3.2-10.6 Z', f: 'brass' }, { p: 'M12 1.6 q3.4 4 3.2 10.6 q-0.2 6.4-3.2 10.2 q-3-3.8-3.2-10.2 q-0.2-6.6 3.2-10.6 Z', f: 'red' }, { p: 'M19 1.6 q3.4 4 3.2 10.6 q-0.2 6.4-3.2 10.2 q-3-3.8-3.2-10.2 q-0.2-6.6 3.2-10.6 Z', f: 'blue' }, { p: 'M5 4 V20 M12 4 V20 M19 4 V20' }],
  // The lifeguard's: a square roof with a cross, the ladder in front.
  tower: [{ r: [8, 16.6, 8, 5.6], f: 'wood' }, { p: 'M8 18.6 h8 M8 20.6 h8' }, { r: [2.6, 1.8, 18.8, 15.4], rx: 1, f: 'white' }, { p: 'M10.2 4.4 h3.6 v3.3 h3.3 v3.6 h-3.3 v3.3 h-3.6 v-3.3 h-3.3 v-3.6 h3.3 Z', f: 'red' }],
  parasol: [{ c: [12, 12, 10.6], f: 'white' }, { p: 'M12 12 L12 1.4 A10.6 10.6 0 0 1 19.5 4.5 Z M12 12 L22.6 12 A10.6 10.6 0 0 1 19.5 19.5 Z M12 12 L12 22.6 A10.6 10.6 0 0 1 4.5 19.5 Z M12 12 L1.4 12 A10.6 10.6 0 0 1 4.5 4.5 Z', f: 'red' }, { c: [12, 12, 1.3], f: 'brass' }],
  // A rack that turns, cards on its four sides.
  postcards: [{ c: [12, 12, 4.6], f: 'steel' }, { r: [6.4, 1.4, 11.2, 6], rx: 0.6, f: 'ice' }, { r: [6.4, 16.6, 11.2, 6], rx: 0.6, f: 'brass' }, { r: [1.4, 6.4, 6, 11.2], rx: 0.6, f: 'green' }, { r: [16.6, 6.4, 6, 11.2], rx: 0.6, f: 'fire' }, { p: 'M8 6 l2.4-2.4 l2 1.8 l1.4-1.2 l2 1.8' }],
  // Four towers, walls between them, a flag.
  castle: [{ r: [4.6, 4.6, 14.8, 14.8], f: 'brass' }, { r: [8.6, 8.6, 6.8, 6.8], f: 'wood' }, { c: [5, 5, 3.4], f: 'pale' }, { c: [19, 5, 3.4], f: 'pale' }, { c: [5, 19, 3.4], f: 'pale' }, { c: [19, 19, 3.4], f: 'pale' }, { p: 'M12 12 V5.4 l4.4 1.7 L12 8.8', f: 'red' }],
  // Season 2, the rest of the island. A counter of ice with three fish on it.
  fish: [{ r: [1.5, 4.5, 21, 15], rx: 1, f: 'ice' }, { p: 'M4 8.6 q4-3.2 8 0 l2.4-1.8 v3.6 l-2.4-1.8 q-4 3.2-8 0 Z', f: 'blue' }, { p: 'M9.6 13 q4-3.2 8 0 l2.4-1.8 v3.6 l-2.4-1.8 q-4 3.2-8 0 Z', f: 'fire' }, { p: 'M3.6 16.4 q3-2.4 6 0 l1.8-1.4 v2.8 l-1.8-1.4 q-3 2.4-6 0 Z', f: 'steel' }],
  scales: [{ r: [3, 13, 18, 8], rx: 1.4, f: 'red' }, { c: [12, 8.4, 6.6], f: 'steel' }, { c: [12, 8.4, 4], f: 'white' }, { c: [12, 17, 2.4], f: 'white' }, { l: [12, 17, 13.4, 15.6] }],
  net: [{ p: 'M3 5 q9-5 18 0 q3 8-2 15 q-7 3-14 0 q-5-7-2-15 Z', f: 'green' }, { p: 'M3 9.5 h18.5 M2.5 14 h19 M4 18.3 h16 M7.5 3.5 v17 M12 2.6 v18.6 M16.5 3.5 v17' }, { c: [4.4, 4.6, 1.9], f: 'fire' }, { c: [19.6, 4.6, 1.9], f: 'fire' }, { c: [12, 21, 1.9], f: 'fire' }],
  anchor: [{ p: 'M10.5 7 h3 v2.4 h4 v2.6 h-4 v6.2 q3.4-0.6 4.6-3.6 l-1.6-0.4 l3.8-3.6 l1.2 5 l-1.4-0.3 q-2 6.5-8.1 7.2 q-6.1-0.7-8.1-7.2 l-1.4 0.3 l1.2-5 l3.8 3.6 l-1.6 0.4 q1.2 3 4.6 3.6 v-6.2 h-4 v-2.6 h4 Z', f: 'black' }, { c: [12, 4.6, 2.8], f: 'steel' }],
  // The mini golf.
  cannon: [{ c: [6.4, 15, 4.2], f: 'wood' }, { c: [17.6, 15, 4.2], f: 'wood' }, { p: 'M8.4 21 V6 q0-3.5 1-4.2 h5.2 q1 0.7 1 4.2 V21 q-3.6 2-7.2 0 Z', f: 'black' }, { l: [8.4, 8, 15.6, 8] }, { l: [8.4, 16, 15.6, 16] }],
  flag: [{ c: [12, 17, 5.6], f: 'green' }, { c: [12, 17, 2.4], f: 'black' }, { p: 'M12 17 V2 L21 5.5 L12 9', f: 'red' }, { c: [5, 11.6, 1.8], f: 'white' }],
  windmill: [{ p: 'M12 12 L9 1.5 h5 Z M12 12 L22.5 9 v5 Z M12 12 L15 22.5 h-5 Z M12 12 L1.5 15 v-5 Z', f: 'white' }, { c: [12, 12, 4.8], f: 'red' }, { c: [12, 12, 1.6], f: 'brass' }],
  // The airport.
  board: [{ r: [1.5, 4, 21, 16], rx: 1.4, f: 'black' }, { r: [4, 6.6, 9, 2.6], f: 'brass' }, { r: [15, 6.6, 5, 2.6], f: 'white' }, { r: [4, 10.7, 9, 2.6], f: 'brass' }, { r: [15, 10.7, 5, 2.6], f: 'white' }, { r: [4, 14.8, 9, 2.6], f: 'brass' }, { r: [15, 14.8, 5, 2.6], f: 'red' }],
  scanner: [{ r: [8, 1, 8, 22], rx: 1, f: 'black' }, { r: [2.5, 5, 19, 14], rx: 1.4, f: 'steel' }, { r: [5, 7.6, 14, 6], rx: 0.8, f: 'green' }, { r: [9, 8.8, 6, 3.6], rx: 0.8, f: 'white' }, { c: [6.6, 16.3, 0.9], f: 'red' }],
  perfume: [{ r: [1.5, 5, 21, 14], rx: 0.8, f: 'pale' }, { r: [3.6, 9, 4.6, 7.6], rx: 0.8, f: 'plum' }, { r: [4.9, 6.6, 2, 2.4], f: 'brass' }, { r: [9.7, 9, 4.6, 7.6], rx: 0.8, f: 'ice' }, { r: [11, 6.6, 2, 2.4], f: 'brass' }, { r: [15.8, 9, 4.6, 7.6], rx: 0.8, f: 'fire' }, { r: [17.1, 6.6, 2, 2.4], f: 'brass' }],
  belt: [{ r: [1.2, 4.5, 21.6, 15], rx: 7.5, f: 'black' }, { r: [6, 9.3, 12, 5.4], rx: 2.7, f: 'steel' }, { r: [5, 5.6, 5, 3], rx: 0.6, f: 'red' }, { r: [13.6, 15.5, 5, 3], rx: 0.6, f: 'blue' }, { r: [14, 5.6, 3.6, 3], rx: 0.6, f: 'brass' }],
  plane: [{ p: 'M12 1 q2 2 2 5.5 v2.5 l8.5 5 v2.6 l-8.5-2.4 v4.4 l3 2.3 v1.9 l-5-1.3 l-5 1.3 v-1.9 l3-2.3 v-4.4 l-8.5 2.4 v-2.6 l8.5-5 v-2.5 q0-3.5 2-5.5 Z', f: 'white' }, { p: 'M10.6 5 q1.4-1 2.8 0', f: 'blue' }, { c: [6.2, 13.4, 1.2], f: 'red' }, { c: [17.8, 13.4, 1.2], f: 'red' }],
  suitcase: [{ r: [8, 1.8, 8, 5], rx: 1.4 }, { r: [2.8, 5, 18.4, 16.5], rx: 2.4, f: 'fire' }, { r: [6, 5, 2.4, 16.5], f: 'dark' }, { r: [15.6, 5, 2.4, 16.5], f: 'dark' }, { r: [10, 11, 4, 3.4], rx: 0.6, f: 'white' }],
  // The winery.
  vines: [{ r: [1.5, 4.2, 21, 3], rx: 1.4, f: 'dark' }, { r: [1.5, 16.8, 21, 3], rx: 1.4, f: 'dark' }, { c: [5.5, 5.7, 3.6], f: 'green' }, { c: [12, 5.7, 3.6], f: 'green' }, { c: [18.5, 5.7, 3.6], f: 'green' }, { c: [5.5, 18.3, 3.6], f: 'green' }, { c: [12, 18.3, 3.6], f: 'green' }, { c: [18.5, 18.3, 3.6], f: 'green' }, { c: [8.8, 7.8, 1.7], f: 'plum' }, { c: [15.2, 16.2, 1.7], f: 'plum' }],
  scarecrow: [{ r: [1.2, 10, 21.6, 4], rx: 1.4, f: 'wood' }, { p: 'M6 9 h12 l1 11 l-3-1.5 l-2 2 l-2-2 l-2 2 l-2-2 l-3 1.5 Z', f: 'blue' }, { c: [12, 7.6, 6.4], f: 'brass' }, { c: [12, 7.6, 3.4], f: 'dark' }],
  press: [{ c: [12, 12, 10], f: 'wood' }, { c: [12, 12, 7], f: 'plum' }, { r: [1.2, 10.3, 21.6, 3.4], rx: 1, f: 'steel' }, { c: [12, 12, 3], f: 'brass' }],
  rack: [{ r: [2, 3, 20, 18], rx: 1, f: 'dark' }, { c: [7, 8, 2.4], f: 'green' }, { c: [12, 8, 2.4], f: 'plum' }, { c: [17, 8, 2.4], f: 'green' }, { c: [7, 15.5, 2.4], f: 'plum' }, { c: [12, 15.5, 2.4], f: 'green' }, { c: [17, 15.5, 2.4], f: 'plum' }],
  olive: [{ p: 'M12 2 q5-1 6.5 3 q4.5 2 3 6.5 q1 5-4 6.5 q-2.5 4.5-7 3 q-5.5 0.5-6.5-4.5 q-4-3-1.5-7 q0.5-5 5-5 q1.5-2.5 4.5-2.5 Z', f: 'green' }, { p: 'M12 12 L17 8 M12 12 L7 7.5 M12 12 L8 17 M12 12 L16.5 16.5' }, { c: [12, 12, 2], f: 'dark' }, { c: [7.5, 12, 1.3], f: 'black' }, { c: [14.5, 6.5, 1.3], f: 'black' }, { c: [18, 13, 1.3], f: 'black' }],
  barrel: [{ r: [3.6, 2, 16.8, 20], rx: 5.5, f: 'wood' }, { r: [2.6, 6, 18.8, 2.6], f: 'steel' }, { r: [2.6, 15.4, 18.8, 2.6], f: 'steel' }, { p: 'M9 2.4 V21.6 M15 2.4 V21.6' }, { c: [12, 12, 1.6], f: 'plum' }],
  // The campsite.
  tent: [{ r: [2, 3, 20, 18], rx: 0.8, f: 'fire' }, { p: 'M12 3 V21 M2 3 L12 7 L22 3 M2 21 L12 17 L22 21' }, { p: 'M9.2 21 L12 14 L14.8 21 Z', f: 'dark' }, { p: 'M2 3 l-1.4-1.4 M22 3 l1.4-1.4 M2 21 l-1.4 1.4 M22 21 l1.4 1.4' }],
  washer: [{ r: [2.5, 2.5, 19, 19], rx: 1.8, f: 'white' }, { r: [2.5, 2.5, 19, 4.2], rx: 1.4, f: 'steel' }, { c: [12, 14, 6], f: 'steel' }, { c: [12, 14, 4], f: 'blue' }, { p: 'M8.6 14 q1.7-2 3.4 0 t3.4 0' }, { c: [18, 4.6, 0.9], f: 'red' }],
  grill: [{ c: [12, 12, 10], f: 'black' }, { c: [12, 12, 7.8], f: 'fire' }, { p: 'M6 7 V17 M9 5 V19 M12 4.3 V19.7 M15 5 V19 M18 7 V17' }, { r: [7, 8, 6, 2.8], rx: 1.4, f: 'dark' }, { r: [11, 13.2, 6, 2.8], rx: 1.4, f: 'dark' }],
  campfire: [{ c: [12, 12, 10], f: 'stone' }, { c: [12, 12, 7.4], f: 'black' }, { p: 'M6.5 17 L17.5 7 M6.5 7 L17.5 17' }, { p: 'M12 5.5 q5 4 4 8 q-1 4-4 4 t-4-4 q0-2.5 2-4 q0.5 1.5 1.5 1.5 q-0.5-3 0.5-5.5 Z', f: 'fire' }, { c: [12, 14, 1.7], f: 'brass' }],
  slide: [{ r: [7, 1.5, 10, 6], rx: 0.8, f: 'wood' }, { p: 'M7 3.5 h10 M7 5.5 h10' }, { r: [6.4, 7.5, 11.2, 15], rx: 2, f: 'red' }, { r: [9, 7.5, 6, 13], rx: 1.4, f: 'steel' }],
  caravan: [{ p: 'M12 23 V19' }, { r: [3, 1.8, 18, 18], rx: 3, f: 'white' }, { r: [3, 8.5, 18, 4], f: 'blue' }, { r: [7, 3.6, 10, 2.8], rx: 0.8, f: 'ice' }, { r: [8.5, 14.2, 7, 3.4], rx: 0.8, f: 'steel' }, { r: [1.2, 9, 1.8, 5], f: 'black' }, { r: [21, 9, 1.8, 5], f: 'black' }],
  hammock: [{ p: 'M12 0.8 L6.5 5.5 M12 0.8 V5 M12 0.8 L17.5 5.5 M12 23.2 L6.5 18.5 M12 23.2 V19 M12 23.2 L17.5 18.5' }, { p: 'M5 5 q7-2 14 0 q2.5 7 0 14 q-7 2-14 0 q-2.5-7 0-14 Z', f: 'fire' }, { p: 'M8.5 4.2 q-1.6 7.8 0 15.6 h2.4 q-1-7.8 0-16 Z M15.5 4.2 q1.6 7.8 0 15.6 h-2.4 q1-7.8 0-16 Z', f: 'pale' }],
  // The resort and the bar.
  speaker: [{ r: [3.5, 1.5, 17, 21], rx: 1.4, f: 'black' }, { c: [12, 7, 3.4], f: 'steel' }, { c: [12, 7, 1.2], f: 'black' }, { c: [12, 15.8, 5], f: 'steel' }, { c: [12, 15.8, 2.2], f: 'red' }],
  mat: [{ r: [4.6, 2.2, 14.8, 20], rx: 1.2, f: 'plum' }, { r: [6.8, 4.4, 10.4, 15.6], rx: 0.8, f: 'pale' }, { r: [3.6, 1.2, 16.8, 4], rx: 2, f: 'plum' }, { c: [12, 13, 2.8], f: 'plum' }],
  microphone: [{ c: [12, 17, 5.6], f: 'black' }, { c: [12, 17, 2.4], f: 'steel' }, { r: [10.6, 8, 2.8, 9.4], rx: 1.2, f: 'steel' }, { c: [12, 5.8, 4.2], f: 'brass' }, { p: 'M8 5.8 h8 M12 1.8 v8' }],
  stool: [{ c: [12, 12, 10], f: 'steel' }, { c: [12, 12, 7.8], f: 'red' }, { c: [12, 12, 4.6] }],
  // The lighthouse and the yacht.
  radio: [{ r: [1.5, 4.5, 21, 15], rx: 1.4, f: 'green' }, { c: [7.4, 11, 3.8], f: 'white' }, { l: [7.4, 11, 9.6, 9] }, { r: [13, 7, 7, 4], rx: 0.6, f: 'brass' }, { c: [14.6, 15, 1.5], f: 'black' }, { c: [18.6, 15, 1.5], f: 'black' }, { l: [19.5, 4.5, 21.5, 0.8] }],
  engine: [{ r: [5, 2, 14, 20], rx: 1.6, f: 'steel' }, { r: [1.5, 5, 3.5, 12], rx: 1, f: 'red' }, { r: [19, 5, 3.5, 12], rx: 1, f: 'red' }, { c: [12, 6.2, 2.4], f: 'black' }, { c: [12, 12, 2.4], f: 'black' }, { c: [12, 17.8, 2.4], f: 'black' }],
  coil: [{ c: [12, 12, 10.4], f: 'wood' }, { c: [12, 12, 7.8], f: 'pale' }, { c: [12, 12, 5.2], f: 'wood' }, { c: [12, 12, 2.4], f: 'dark' }, { p: 'M20.4 18.2 q2 1.2 2.6 3.8' }],
};

/**
 * A bed on the plan is two squares long: the same thing in a 24 × 48 box, its head at the top and the
 * blanket's edge where the squares meet. In a statement it keeps its short drawing above.
 */
export const LONG: Record<string, Shape[]> = {
  bed: [{ r: [2.6, 1.6, 18.8, 44.8], rx: 1.8, f: 'dark' }, { r: [4.6, 3.6, 14.8, 40.8], rx: 1, f: 'white' }, { r: [6.4, 5.4, 11.2, 7], rx: 2, f: 'ice' }, { r: [4.6, 24, 14.8, 20.4], rx: 1, f: 'red' }, { r: [4.6, 20.6, 14.8, 3.6], f: 'pale' }],
  cot: [{ p: 'M1.8 7 h3 M19.2 7 h3 M1.8 17 h3 M19.2 17 h3 M1.8 31 h3 M19.2 31 h3 M1.8 41 h3 M19.2 41 h3' }, { r: [3.6, 1.6, 16.8, 44.8], rx: 1.6, f: 'green' }, { r: [6, 4, 12, 7.6], rx: 2.2, f: 'white' }, { r: [3.6, 24, 16.8, 22.4], rx: 1.6, f: 'steel' }, { l: [3.6, 27.4, 20.4, 27.4] }],
};

/** The icons the scenes actually use, for a test to compare against. */
export const glyphNames = Object.keys(GLYPHS);
