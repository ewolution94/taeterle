// The furniture, drawn as a floor plan draws it: from above, in line, no perspective.
//
// Each glyph is a list of shapes in a 24 × 24 box, stroked in the plan's ink. They are read at
// about 30 px on a phone, so there is no room for detail — what has to come across is the
// *footprint*: a stove is a square with four rings, a bench is a slatted bar, a piano is a lid
// with a straight keyboard edge. Anything finer disappears.

export type Shape =
  | { r: [number, number, number, number]; rx?: number }
  | { c: [number, number, number] }
  | { l: [number, number, number, number] }
  | { p: string };

/** Every icon a scene may name (shared/scenes.mjs); tests/glyphs.test.mjs checks none is missing. */
export const GLYPHS: Record<string, Shape[]> = {
  // A grand piano: the lid's curve, the straight keyboard edge.
  piano: [{ p: 'M4 19 V8 q0-4 5-4 h4 q7 0 7 7 q0 8-7 8 h-4 q-5 0-5-4 Z' }, { l: [4, 15, 11, 15] }],
  // A bar counter: a long run with a raised rail along the serving side.
  bar: [{ r: [2, 8, 20, 8], rx: 1 }, { l: [2, 13, 22, 13] }],
  ice: [{ p: 'M8 7 h8 l-1.5 10 h-5 Z' }, { l: [8, 10, 16, 10] }],
  stove: [{ r: [4, 4, 16, 16], rx: 1 }, { c: [9, 9, 2.2] }, { c: [15, 9, 2.2] }, { c: [9, 15, 2.2] }, { c: [15, 15, 2.2] }],
  books: [{ r: [3, 8, 18, 8], rx: 0.5 }, { l: [8, 8, 8, 16] }, { l: [13, 8, 13, 16] }, { l: [18, 8, 18, 16] }],
  fountain: [{ c: [12, 12, 8.5] }, { c: [12, 12, 4.5] }, { c: [12, 12, 1.2] }],
  fridge: [{ r: [5, 3, 14, 18], rx: 1 }, { l: [5, 10, 19, 10] }, { l: [16, 6, 16, 8] }, { l: [16, 13, 16, 15] }],
  fireplace: [{ p: 'M3 18 V9 h18 v9' }, { r: [7, 12, 10, 6] }, { l: [7, 18, 17, 12] }, { l: [11, 18, 17, 15] }],
  clock: [{ c: [12, 12, 8.5] }, { l: [12, 12, 12, 7] }, { l: [12, 12, 15.5, 13] }],
  table: [{ r: [4, 7, 16, 10], rx: 1 }, { l: [9, 7, 9, 17] }, { l: [15, 7, 15, 17] }],
  plant: [{ c: [12, 12, 7.5] }, { l: [12, 4.5, 12, 19.5] }, { l: [4.5, 12, 19.5, 12] }, { l: [7, 7, 17, 17] }, { l: [17, 7, 7, 17] }],
  desk: [{ r: [3, 6, 18, 7], rx: 1 }, { p: 'M9 17 a3.5 3.5 0 0 1 7 0' }],
  safe: [{ r: [5, 5, 14, 14], rx: 1 }, { c: [12, 12, 3.6] }, { l: [12, 12, 14.6, 12] }],
  mirror: [{ r: [4, 9, 16, 5], rx: 2.5 }, { l: [7, 10, 9, 13] }, { l: [11, 10, 13, 13] }],
  curtain: [{ l: [3, 6, 21, 6] }, { p: 'M4 6 q2 6 0 12 M8.7 6 q2 6 0 12 M13.3 6 q2 6 0 12 M18 6 q2 6 0 12' }],
  lamp: [{ c: [12, 12, 4 ] }, { l: [12, 3, 12, 6] }, { l: [12, 18, 12, 21] }, { l: [3, 12, 6, 12] }, { l: [18, 12, 21, 12] }],
  ticket: [{ r: [3, 8, 18, 9], rx: 1 }, { l: [3, 13, 21, 13] }, { l: [12, 13, 12, 17] }],
  bench: [{ r: [3, 9, 18, 6], rx: 1 }, { l: [8, 9, 8, 15] }, { l: [12, 9, 12, 15] }, { l: [16, 9, 16, 15] }],
  harp: [{ p: 'M7 19 L7 6 q8 1 10 13 Z' }, { l: [9, 17, 9, 8] }, { l: [11, 17.6, 11, 9.5] }, { l: [13, 18.2, 13, 12] }],
  trunk: [{ r: [3, 7, 18, 11], rx: 1 }, { l: [3, 12, 21, 12] }, { l: [9, 10, 9, 14] }, { l: [15, 10, 15, 14] }],
  rail: [{ l: [3, 7, 21, 7] }, { p: 'M6 7 v5 M10 7 v5 M14 7 v5 M18 7 v5' }, { l: [4, 16, 20, 16] }],
  statue: [{ c: [12, 9, 3.4] }, { r: [6, 14, 12, 5], rx: 1 }],
  column: [{ r: [5, 5, 14, 14] }, { c: [12, 12, 5.2] }],
  painting: [{ l: [3, 5, 21, 5] }, { r: [6, 7, 12, 10], rx: 0.5 }, { l: [6, 7, 18, 17] }],
  till: [{ r: [4, 6, 16, 12], rx: 1 }, { l: [4, 13, 20, 13] }, { l: [9, 16, 15, 16] }],
  shelf: [{ r: [3, 9, 18, 6] }, { l: [7, 9, 7, 15] }, { l: [11, 9, 11, 15] }, { l: [15, 9, 15, 15] }, { l: [19, 9, 19, 15] }],
  locker: [{ r: [5, 4, 14, 16], rx: 1 }, { l: [12, 4, 12, 20] }, { l: [10, 11, 10.8, 11] }, { l: [13.2, 11, 14, 11] }],
  ladder: [{ l: [7, 3, 7, 21] }, { l: [17, 3, 17, 21] }, { l: [7, 7, 17, 7] }, { l: [7, 12, 17, 12] }, { l: [7, 17, 17, 17] }],
  wheel: [{ c: [12, 12, 8] }, { c: [12, 12, 2.4] }, { l: [12, 4, 12, 20] }, { l: [4, 12, 20, 12] }, { l: [6.3, 6.3, 17.7, 17.7] }, { l: [17.7, 6.3, 6.3, 17.7] }],
  crate: [{ r: [4, 4, 16, 16], rx: 1 }, { l: [4, 4, 20, 20] }, { l: [20, 4, 4, 20] }],
  bed: [{ r: [5, 3, 14, 18], rx: 1.5 }, { l: [5, 9, 19, 9] }, { r: [7, 4.6, 10, 3], rx: 1 }],
  telescope: [{ c: [12, 14, 6.5] }, { p: 'M9 10 L15 4' }, { l: [13.5, 2.5, 17, 6] }],
};

/** The icons the scenes actually use, for a test to compare against. */
export const glyphNames = Object.keys(GLYPHS);
