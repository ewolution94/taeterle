// What a statement is, and what it says.
//
// A clue is data, never a sentence: `{ kind, who, … }`. The German and the English both come
// out of the same object (`clueText`), so a new kind can't be added in one language only.
// The app, the generator and the tests all read these.

/**
 * @typedef {Object} Clue
 * @property {'each'|'empty'|'paired'|'most'|'taken'|'free'|'room'|'notroom'|'col'|'row'|'beside'|'count'|'same'|'apart'|'ns'|'ew'|'on'|'only'} kind
 * @property {number} [who]   index into the case's cast; a rule about everybody (RULES) has none
 * @property {number} [other] the second person, for a relation
 * @property {number} [room]  index into scene.rooms
 * @property {number} [col]   0-based column
 * @property {number} [row]   0-based row
 * @property {number} [obj]   index into scene.objects
 * @property {number} [d]     rows or columns between two people, signed
 * @property {number} [n]     how many others share the room
 * @property {string} [seat]  a kind of seat (SEATS): on one, or the only person on one
 * @property {boolean} [killer] the victim's one statement when they have to be placed too: alone with the killer
 */

/** Column letters, as far as the largest plan goes. */
export const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

/**
 * What people can be on. A plan has a few of a kind, so "on a chair" leaves a few squares, and "the only
 * person on a chair" says something about everybody. Unlike the furniture (`scene.objects`) a seat
 * doesn't take its square (`scene.seats`). Furniture made to sit or lie on (`seat` on an object: a bunk, a
 * bench) is both: somebody can be on it, and somebody can be beside it. `scene.sits` has all of them.
 */
export const SEATS = {
  chair: { icon: 'chair', everyDe: 'Auf jedem Stuhl', de: 'Stuhl', en: 'chair', onDe: 'auf einem Stuhl', onEn: 'on a chair' },
  armchair: { icon: 'armchair', everyDe: 'In jedem Sessel', de: 'Sessel', en: 'armchair', onDe: 'in einem Sessel', onEn: 'in an armchair' },
  cot: { icon: 'cot', everyDe: 'Auf jedem Feldbett', de: 'Feldbett', en: 'camp bed', onDe: 'auf einem Feldbett', onEn: 'on a camp bed' },
  rug: { icon: 'rug', everyDe: 'Auf jedem Teppich', de: 'Teppich', en: 'rug', onDe: 'auf einem Teppich', onEn: 'on a rug' },
  towel: { icon: 'towel', everyDe: 'Auf jedem Handtuch', de: 'Handtuch', en: 'towel', onDe: 'auf einem Handtuch', onEn: 'on a towel' },
  bunk: { icon: 'bed', everyDe: 'In jedem Etagenbett', de: 'Etagenbett', en: 'bunk', onDe: 'in einem Etagenbett', onEn: 'in a bunk' },
  bench: { icon: 'bench', everyDe: 'Auf jeder Bank', de: 'Bank', en: 'bench', onDe: 'auf einer Bank', onEn: 'on a bench' },
  sofa: { icon: 'sofa', everyDe: 'Auf jedem Sofa', de: 'Sofa', en: 'sofa', onDe: 'auf einem Sofa', onEn: 'on a sofa' },
  lounger: { icon: 'lounger', everyDe: 'Auf jeder Liege', de: 'Liege', en: 'lounger', onDe: 'auf einer Liege', onEn: 'on a lounger' },
  suitcase: { icon: 'suitcase', everyDe: 'Auf jedem Koffer', de: 'Koffer', en: 'suitcase', onDe: 'auf einem Koffer', onEn: 'on a suitcase' },
  barrel: { icon: 'barrel', everyDe: 'Auf jedem Weinfass', de: 'Weinfass', en: 'wine barrel', onDe: 'auf einem Weinfass', onEn: 'on a wine barrel' },
  hammock: { icon: 'hammock', everyDe: 'In jeder Hängematte', de: 'Hängematte', en: 'hammock', onDe: 'in einer Hängematte', onEn: 'in a hammock' },
  mat: { icon: 'mat', everyDe: 'Auf jeder Yogamatte', de: 'Yogamatte', en: 'yoga mat', onDe: 'auf einer Yogamatte', onEn: 'on a yoga mat' },
  stool: { icon: 'stool', everyDe: 'Auf jedem Barhocker', de: 'Barhocker', en: 'bar stool', onDe: 'auf einem Barhocker', onEn: 'on a bar stool' },
  coil: { icon: 'coil', everyDe: 'Auf jeder Taurolle', de: 'Taurolle', en: 'coil of rope', onDe: 'auf einer Taurolle', onEn: 'on a coil of rope' },
};

/** Is there a seat of this kind on the square? */
export const isSeat = (scene, cell, kind) => scene.sits.some((s) => s.cells.includes(cell) && s.kind === kind);

/** Furniture on the square that nobody sits or lies on, or no ground at all (the sea, a rock), so nobody can be there. */
export const isBlocked = (scene, cell) =>
  !!scene.areas[scene.room[cell]].closed || scene.objects.some((o) => !o.seat && o.cells.includes(cell));

export const rowOf = (scene, cell) => Math.floor(cell / scene.n);
export const colOf = (scene, cell) => cell % scene.n;
export const roomOf = (scene, cell) => scene.room[cell];

/** Orthogonally next to the object **and in the same room**: never diagonally, never through a wall, never on it. */
export function beside(scene, cell, objIndex) {
  const o = scene.objects[objIndex];
  if (o.cells.includes(cell)) return false;
  return o.cells.some((at) => {
    const dr = Math.abs(rowOf(scene, cell) - rowOf(scene, at));
    const dc = Math.abs(colOf(scene, cell) - colOf(scene, at));
    return dr + dc === 1 && roomOf(scene, cell) === roomOf(scene, at);
  });
}

/**
 * What a case may say about everybody at once (`kase.rules`, the island's): it's nobody's statement, so it
 * has no `who`, and it stands above the cards. `seat` is what it's about, for the two about furniture.
 */
export const RULES = {
  each: { de: 'In jedem Raum ist jemand.', en: 'There is someone in every room.' },
  empty: { de: 'Genau ein Raum ist leer.', en: 'Exactly one room is empty.' },
  paired: { de: 'Niemand ist allein in einem Raum.', en: 'No one is alone in a room.' },
  most: { de: 'In keinem Raum sind mehr als zwei.', en: 'No room has more than two people.' },
  taken: { de: '{everyDe} ist jemand.', en: 'There is someone {everyEn}.' },
  free: { de: 'Niemand ist {onDe}.', en: 'No one is {onEn}.' },
};
export const isRule = (clue) => clue.kind in RULES;

export function ruleText(rule, lang) {
  const seat = SEATS[rule.seat];
  return RULES[rule.kind][lang].replace(/\{(\w+)\}/, (_, key) => (key === 'everyEn' ? seat.onEn.replace(/ an? /, ' every ') : seat[key]));
}

/** How many people are in each room, and how many aren't anywhere yet. */
function headcount(scene, pos) {
  const rooms = scene.rooms.map(() => 0);
  let waiting = 0;
  for (const cell of pos) {
    if (cell < 0) waiting++;
    else rooms[roomOf(scene, cell)]++;
  }
  return { rooms, waiting };
}

/** Can the rule still come true with the people who aren't placed yet? With everybody placed: does it hold? */
export function ruleCanHold(rule, scene, pos) {
  if (rule.kind === 'free') return !pos.some((c) => c >= 0 && isSeat(scene, c, rule.seat));
  const { rooms, waiting } = headcount(scene, pos);
  const empty = rooms.filter((n) => n === 0).length;
  switch (rule.kind) {
    case 'each': return empty <= waiting;
    case 'empty': return empty >= 1 && empty - 1 <= waiting;
    case 'paired': return rooms.filter((n) => n === 1).length <= waiting;
    case 'most': return rooms.every((n) => n <= 2);
    case 'taken': return scene.sits.filter((s) => s.kind === rule.seat && !s.cells.some((c) => pos.includes(c))).length <= waiting;
    default: throw new Error(`unknown rule: ${rule.kind}`);
  }
}

/** The people a clue talks about. `count` and `only` depend on where everyone is, so they name them all. */
export function people(clue, castSize) {
  if (clue.kind === 'count' || clue.kind === 'only' || isRule(clue)) return Array.from({ length: castSize }, (_, i) => i);
  return clue.other === undefined ? [clue.who] : [clue.who, clue.other];
}

/**
 * True when the clue needs only its own person's cell, so a domain can be filtered by it alone. `only`
 * is one of them: what it says about everybody else is a filter on their domains too (`keepsOff`).
 */
export const isUnary = (clue) => clue.other === undefined && clue.kind !== 'count' && !isRule(clue);

/**
 * Does `pos` satisfy the clue? Every person the clue names must be placed.
 * @param {Clue} clue
 * @param {{n:number, room:number[], objects:{cell:number}[]}} scene
 * @param {number[]} pos cell per person
 */
export function holds(clue, scene, pos) {
  if (isRule(clue)) return ruleCanHold(clue, scene, pos);
  const cell = pos[clue.who];
  switch (clue.kind) {
    case 'room': return roomOf(scene, cell) === clue.room;
    case 'notroom': return roomOf(scene, cell) !== clue.room;
    case 'col': return colOf(scene, cell) === clue.col;
    case 'row': return rowOf(scene, cell) === clue.row;
    case 'beside': return beside(scene, cell, clue.obj);
    case 'on': return isSeat(scene, cell, clue.seat);
    case 'only': return isSeat(scene, cell, clue.seat) && pos.every((c, p) => p === clue.who || !isSeat(scene, c, clue.seat));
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

/** "The only person on a chair" also means: whoever isn't meant is on none of them. "No one is on a towel" means everybody. */
export const keepsOff = (clue, scene, who, cell) =>
  (clue.kind === 'free' || (clue.kind === 'only' && clue.who !== who)) && isSeat(scene, cell, clue.seat);

/** Could this person stand here, as far as this clue alone can say? Used to narrow a domain. */
export function allowsUnary(clue, scene, cell) {
  switch (clue.kind) {
    case 'room': return roomOf(scene, cell) === clue.room;
    case 'notroom': return roomOf(scene, cell) !== clue.room;
    case 'col': return colOf(scene, cell) === clue.col;
    case 'row': return rowOf(scene, cell) === clue.row;
    case 'beside': return beside(scene, cell, clue.obj);
    case 'on':
    case 'only': return isSeat(scene, cell, clue.seat);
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
      return de ? `${who} ist in Zeile ${clue.row + 1}.` : `${who} is in row ${clue.row + 1}.`;
    case 'beside':
      return de ? `${who} steht ${scene.objects[clue.obj].nebenDe}.` : `${who} is standing ${scene.objects[clue.obj].besideEn}.`;
    case 'on':
      return de ? `${who} ist ${SEATS[clue.seat].onDe}.` : `${who} is ${SEATS[clue.seat].onEn}.`;
    case 'only':
      return de ? `${who} ist als einzige Person ${SEATS[clue.seat].onDe}.` : `${who} is the only person ${SEATS[clue.seat].onEn}.`;
    case 'count':
      if (clue.killer) return de ? `${who} war allein mit dem Täter im Raum.` : `${who} was alone in a room with the killer.`;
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
      if (de) return `${who} ist ${plural('de', n, 'Zeile', 'Zeilen')} ${clue.d < 0 ? 'über' : 'unter'} ${other}.`;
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
    case 'row': return de ? `in Zeile ${clue.row + 1}` : `in row ${clue.row + 1}`;
    case 'beside': return de ? scene.objects[clue.obj].nebenDe : scene.objects[clue.obj].besideEn;
    case 'on': return de ? SEATS[clue.seat].onDe : SEATS[clue.seat].onEn;
    case 'only': return de ? `als einzige Person ${SEATS[clue.seat].onDe}` : `the only person ${SEATS[clue.seat].onEn}`;
    case 'count':
      if (clue.killer) return de ? 'allein mit dem Täter' : 'alone with the killer';
      if (clue.n === 0) return de ? 'allein im Raum' : 'alone in the room';
      if (clue.n === 1) return de ? 'zu zweit im Raum' : 'one other in the room';
      return de ? `mit ${clue.n} anderen im Raum` : `${clue.n} others in the room`;
    case 'same': return de ? `im selben Raum wie ${other}` : `in the same room as ${other}`;
    case 'apart': return de ? `nicht im selben Raum wie ${other}` : `not in the same room as ${other}`;
    case 'ns': return de
      ? `${plural('de', n, 'Zeile', 'Zeilen')} ${clue.d < 0 ? 'über' : 'unter'} ${other}`
      : `${plural('en', n, 'row', 'rows')} ${clue.d < 0 ? 'above' : 'below'} ${other}`;
    case 'ew': return de
      ? `${plural('de', n, 'Spalte', 'Spalten')} ${clue.d < 0 ? 'links' : 'rechts'} von ${other}`
      : `${plural('en', n, 'column', 'columns')} ${clue.d < 0 ? 'left' : 'right'} of ${other}`;
    default: throw new Error(`unknown clue kind: ${clue.kind}`);
  }
}

/** What the victim says when nobody has told you where they were found: the rule of the game itself. */
const withKiller = (victim) => ({ kind: 'count', who: victim, n: 1, killer: true });

/** "Nils is two rows above Ivo" is Ivo's to say when Nils is the victim: they have one statement only. */
const saidByOther = (clue) =>
  clue.kind === 'ns' || clue.kind === 'ew'
    ? { ...clue, who: clue.other, other: clue.who, d: -clue.d }
    : { ...clue, who: clue.other, other: clue.who };

/** The statements when the victim has to be placed like everybody else. */
export const asHidden = (kase) => [
  withKiller(kase.victim),
  ...kase.clues.filter((c) => c.who !== kase.victim || c.other !== undefined).map((c) => (c.who === kase.victim ? saidByOther(c) : c)),
  ...(kase.more ?? []),
  ...(kase.rules ?? []),
];

/** Every kind there is, so a test can prove both languages cover all of them. */
export const KINDS = ['room', 'notroom', 'col', 'row', 'beside', 'count', 'same', 'apart', 'ns', 'ew', 'on', 'only'];
