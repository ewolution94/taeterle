// What a statement is, and what it says.
//
// A clue is data, never a sentence: `{ kind, who, … }`. The German and the English both come
// out of the same object (`clueText`), so a new kind can't be added in one language only.
// The app, the generator and the tests all read these.

/**
 * @typedef {Object} Clue
 * @property {'room'|'notroom'|'col'|'row'|'beside'|'count'|'same'|'apart'|'ns'|'ew'} kind
 * @property {number} who     index into the case's cast
 * @property {number} [other] the second person, for a relation
 * @property {number} [room]  index into scene.rooms
 * @property {number} [col]   0-based column
 * @property {number} [row]   0-based row
 * @property {number} [obj]   index into scene.objects
 * @property {number} [d]     rows or columns between two people, signed
 * @property {number} [n]     how many others share the room
 */

/** Column letters. Seven rooms is the most a scene has, so A–H is plenty. */
export const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export const rowOf = (scene, cell) => Math.floor(cell / scene.n);
export const colOf = (scene, cell) => cell % scene.n;
export const roomOf = (scene, cell) => scene.room[cell];

/** Orthogonally next to the object **and in the same room** — never diagonally, never through a wall. */
export function beside(scene, cell, objIndex) {
  const o = scene.objects[objIndex];
  const dr = Math.abs(rowOf(scene, cell) - rowOf(scene, o.cell));
  const dc = Math.abs(colOf(scene, cell) - colOf(scene, o.cell));
  return dr + dc === 1 && roomOf(scene, cell) === roomOf(scene, o.cell);
}

/** The people a clue talks about. `count` depends on where everyone stands, so it names them all. */
export function people(clue, castSize) {
  if (clue.kind === 'count') return Array.from({ length: castSize }, (_, i) => i);
  return clue.other === undefined ? [clue.who] : [clue.who, clue.other];
}

/** True when the clue needs only its own person's cell, so a domain can be filtered by it alone. */
export const isUnary = (clue) => clue.other === undefined && clue.kind !== 'count';

/**
 * Does `pos` satisfy the clue? Every person the clue names must be placed.
 * @param {Clue} clue
 * @param {{n:number, room:number[], objects:{cell:number}[]}} scene
 * @param {number[]} pos cell per person
 */
export function holds(clue, scene, pos) {
  const cell = pos[clue.who];
  switch (clue.kind) {
    case 'room': return roomOf(scene, cell) === clue.room;
    case 'notroom': return roomOf(scene, cell) !== clue.room;
    case 'col': return colOf(scene, cell) === clue.col;
    case 'row': return rowOf(scene, cell) === clue.row;
    case 'beside': return beside(scene, cell, clue.obj);
    case 'count': {
      const mine = roomOf(scene, cell);
      let n = 0;
      for (let p = 0; p < pos.length; p++) if (p !== clue.who && roomOf(scene, pos[p]) === mine) n++;
      return n === clue.n;
    }
    case 'same': return roomOf(scene, cell) === roomOf(scene, pos[clue.other]);
    case 'apart': return roomOf(scene, cell) !== roomOf(scene, pos[clue.other]);
    case 'ns': return rowOf(scene, cell) - rowOf(scene, pos[clue.other]) === clue.d;
    case 'ew': return colOf(scene, cell) - colOf(scene, pos[clue.other]) === clue.d;
    default: throw new Error(`unknown clue kind: ${clue.kind}`);
  }
}

/** Could this person stand here, as far as this clue alone can say? Used to narrow a domain. */
export function allowsUnary(clue, scene, cell) {
  switch (clue.kind) {
    case 'room': return roomOf(scene, cell) === clue.room;
    case 'notroom': return roomOf(scene, cell) !== clue.room;
    case 'col': return colOf(scene, cell) === clue.col;
    case 'row': return rowOf(scene, cell) === clue.row;
    case 'beside': return beside(scene, cell, clue.obj);
    default: return true;
  }
}

/**
 * The same clue for two people, seen from `who`'s side: given the other at `otherCell`,
 * could `who` stand at `cell`?
 */
export function allowsPair(clue, scene, who, cell, otherCell) {
  const mine = who === clue.who;
  const a = mine ? cell : otherCell;
  const b = mine ? otherCell : cell;
  switch (clue.kind) {
    case 'same': return roomOf(scene, a) === roomOf(scene, b);
    case 'apart': return roomOf(scene, a) !== roomOf(scene, b);
    case 'ns': return rowOf(scene, a) - rowOf(scene, b) === clue.d;
    case 'ew': return colOf(scene, a) - colOf(scene, b) === clue.d;
    default: return true;
  }
}

const plural = (lang, n, one, many) => `${n} ${n === 1 ? one : many}`;

/**
 * The clue as a sentence. Names are proper nouns and stay; everything else is per language.
 * Rooms and objects carry their own prepositional phrase ("in der Küche", "neben dem Herd"),
 * because German articles can't be assembled from a bare noun.
 */
export function clueText(clue, { scene, cast, lang }) {
  const de = lang === 'de';
  const nm = (i) => cast[i].name;
  const who = nm(clue.who);
  const other = clue.other === undefined ? '' : nm(clue.other);
  switch (clue.kind) {
    case 'room':
      return de ? `${who} ist ${scene.rooms[clue.room].inDe}.` : `${who} is ${scene.rooms[clue.room].inEn}.`;
    case 'notroom':
      return de ? `${who} ist nicht ${scene.rooms[clue.room].inDe}.` : `${who} is not ${scene.rooms[clue.room].inEn}.`;
    case 'col':
      return de ? `${who} ist in Spalte ${COLS[clue.col]}.` : `${who} is in column ${COLS[clue.col]}.`;
    case 'row':
      return de ? `${who} ist in Reihe ${clue.row + 1}.` : `${who} is in row ${clue.row + 1}.`;
    case 'beside':
      return de ? `${who} steht ${scene.objects[clue.obj].nebenDe}.` : `${who} is standing ${scene.objects[clue.obj].besideEn}.`;
    case 'count':
      if (clue.n === 0) return de ? `${who} teilt den Raum mit niemandem.` : `${who} shares the room with no one.`;
      return de
        ? `${who} teilt den Raum mit ${plural('de', clue.n, 'weiteren Person', 'weiteren Personen')}.`
        : `${who} shares the room with ${plural('en', clue.n, 'other', 'others')}.`;
    case 'same':
      return de ? `${who} ist im selben Raum wie ${other}.` : `${who} is in the same room as ${other}.`;
    case 'apart':
      return de ? `${who} ist nicht im selben Raum wie ${other}.` : `${who} is not in the same room as ${other}.`;
    case 'ns': {
      const n = Math.abs(clue.d);
      if (de) return `${who} ist ${plural('de', n, 'Reihe', 'Reihen')} ${clue.d < 0 ? 'über' : 'unter'} ${other}.`;
      return `${who} is ${plural('en', n, 'row', 'rows')} ${clue.d < 0 ? 'above' : 'below'} ${other}.`;
    }
    case 'ew': {
      const n = Math.abs(clue.d);
      if (de) return `${who} ist ${plural('de', n, 'Spalte', 'Spalten')} ${clue.d < 0 ? 'links von' : 'rechts von'} ${other}.`;
      return `${who} is ${plural('en', n, 'column', 'columns')} ${clue.d < 0 ? 'left of' : 'right of'} ${other}.`;
    }
    default:
      throw new Error(`unknown clue kind: ${clue.kind}`);
  }
}

/**
 * The same clue without its subject, for a card that already shows whose it is: "in the Kitchen",
 * "2 rows above Ivo". First names only; they're unique within a scene.
 */
export function clueShort(clue, { scene, cast, lang }) {
  const de = lang === 'de';
  const other = clue.other === undefined ? '' : cast[clue.other].name.split(' ')[0];
  const n = Math.abs(clue.d ?? 0);
  switch (clue.kind) {
    case 'room': return de ? scene.rooms[clue.room].inDe : scene.rooms[clue.room].inEn;
    case 'notroom': return de ? `nicht ${scene.rooms[clue.room].inDe}` : `not ${scene.rooms[clue.room].inEn}`;
    case 'col': return de ? `in Spalte ${COLS[clue.col]}` : `in column ${COLS[clue.col]}`;
    case 'row': return de ? `in Reihe ${clue.row + 1}` : `in row ${clue.row + 1}`;
    case 'beside': return de ? scene.objects[clue.obj].nebenDe : scene.objects[clue.obj].besideEn;
    case 'count':
      if (clue.n === 0) return de ? 'allein im Raum' : 'alone in the room';
      if (clue.n === 1) return de ? 'zu zweit im Raum' : 'one other in the room';
      return de ? `mit ${clue.n} anderen im Raum` : `${clue.n} others in the room`;
    case 'same': return de ? `im selben Raum wie ${other}` : `in the same room as ${other}`;
    case 'apart': return de ? `nicht im selben Raum wie ${other}` : `not in the same room as ${other}`;
    case 'ns': return de
      ? `${plural('de', n, 'Reihe', 'Reihen')} ${clue.d < 0 ? 'über' : 'unter'} ${other}`
      : `${plural('en', n, 'row', 'rows')} ${clue.d < 0 ? 'above' : 'below'} ${other}`;
    case 'ew': return de
      ? `${plural('de', n, 'Spalte', 'Spalten')} ${clue.d < 0 ? 'links' : 'rechts'} von ${other}`
      : `${plural('en', n, 'column', 'columns')} ${clue.d < 0 ? 'left' : 'right'} of ${other}`;
    default: throw new Error(`unknown clue kind: ${clue.kind}`);
  }
}

/** Every kind there is, so a test can prove both languages cover all of them. */
export const KINDS = ['room', 'notroom', 'col', 'row', 'beside', 'count', 'same', 'apart', 'ns', 'ew'];
