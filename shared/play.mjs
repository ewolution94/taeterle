// What a half-played plan means: where somebody could still stand, which statements it already
// answers, and whether anything changed since it was last kept. No Svelte and no DOM, so the page
// and the tests read the same rules.

import { colOf, holds, isBlocked, isRule, isSeat, people, roomOf, rowOf, ruleCanHold } from './clues.mjs';

/** Free of furniture, and nobody else in its row or its column. */
export function canStandAt(scene, at, who, cell) {
  if (isBlocked(scene, cell)) return false;
  return at.every(
    (c, p) => p === who || c < 0 || (rowOf(scene, c) !== rowOf(scene, cell) && colOf(scene, c) !== colOf(scene, cell)),
  );
}

/** Everybody in the order they're shown: the victim first, then by name. */
export const inOrder = (cast, victim) => [
  victim,
  ...[...cast.keys()].filter((who) => who !== victim).sort((a, b) => cast[a].name.localeCompare(cast[b].name, 'de')),
];

/** Everybody who shares a row or a column with somebody else. Only possible with the help switched off. */
export function clashes(scene, at) {
  const out = new Set();
  at.forEach((a, p) =>
    at.forEach((b, q) => {
      if (p < q && a >= 0 && b >= 0 && (rowOf(scene, a) === rowOf(scene, b) || colOf(scene, a) === colOf(scene, b))) out.add(p).add(q);
    }),
  );
  return out;
}

/** Broken whatever comes: one person too many in a room, or somebody else on "the only" seat. */
function brokenAlready(clue, scene, at) {
  if (isRule(clue)) return !ruleCanHold(clue, scene, at);
  const cell = at[clue.who];
  if (clue.kind === 'only') return at.some((c, p) => c >= 0 && isSeat(scene, c, clue.seat) !== (p === clue.who));
  if (clue.kind !== 'count' || cell < 0) return false;
  return at.filter((c, p) => p !== clue.who && c >= 0 && roomOf(scene, c) === roomOf(scene, cell)).length > clue.n;
}

/**
 * Where a statement stands on this plan: 'open' until everybody it names has a square (or it's past
 * saving before that), then whether it 'holds' or is 'broken'.
 */
export function clueState(clue, scene, at) {
  if (brokenAlready(clue, scene, at)) return 'broken';
  if (people(clue, at.length).some((p) => at[p] < 0)) return 'open';
  return holds(clue, scene, at) ? 'holds' : 'broken';
}

/**
 * The squares `who` could take that break no statement naming them, as far as the people already
 * placed can tell. It never looks at the solution: a statement about somebody who isn't on the
 * plan yet rules nothing out.
 */
export function squaresFor(scene, clues, at, who) {
  const about = clues.filter((c) => people(c, at.length).includes(who));
  const out = new Set();
  for (let cell = 0; cell < scene.n * scene.n; cell++) {
    if (!canStandAt(scene, at, who, cell)) continue;
    const trial = at.slice();
    trial[who] = cell;
    if (about.every((c) => clueState(c, scene, trial) !== 'broken')) out.add(cell);
  }
  return out;
}

/** The same plan: everybody on the same squares, the same pencil marks. */
export function samePlan(a, b) {
  if (!a || !b) return a === b;
  if (a.at.length !== b.at.length || a.at.some((c, i) => c !== b.at[i])) return false;
  const keys = Object.keys(a.marks);
  if (keys.length !== Object.keys(b.marks).length || !keys.every((k) => a.marks[k] === b.marks[k])) return false;
  return names(a) === names(b);
}

/** The names noted on the squares, in one comparable string. Plans from before 2026-12-22 have none. */
const names = (plan) =>
  Object.entries(plan.who ?? {})
    .filter(([, who]) => who.length)
    .map(([cell, who]) => `${cell}:${[...who].sort((x, y) => x - y)}`)
    .sort()
    .join(' ');

/**
 * Is this plan about the case as it is now? A case can be replaced under its own id (tools/cases.mjs);
 * its `rev` moves on then, and a plan somebody left open belongs to the puzzle before it. The first
 * cases and their plans carry no `rev`.
 */
export const planFits = (plan, kase) => (plan.rev ?? 0) === (kase.rev ?? 0);

/** Nothing on it yet but whoever is `given` from the start: the victim, or with -1 nobody. */
export const untouched = (plan, given) =>
  plan.at.every((c, p) => p === given || c < 0) && Object.keys(plan.marks).length === 0 && !names(plan);

/**
 * The squares a stroke of the pencil covers: a straight line from where it started, along the row or
 * the column the finger has gone further in. A finger never keeps to one row on its own.
 */
export function strokeCells(n, from, to) {
  const [r0, c0] = [Math.floor(from / n), from % n];
  const [r1, c1] = [Math.floor(to / n), to % n];
  const across = Math.abs(c1 - c0) >= Math.abs(r1 - r0);
  const [a, b] = across ? [c0, c1] : [r0, r1];
  const out = [];
  for (let i = Math.min(a, b); i <= Math.max(a, b); i++) out.push(across ? r0 * n + i : i * n + c0);
  return out;
}

/**
 * The notes after a stroke over `cells`: crossed off, or with `person` noted on each. `rub` takes the
 * same thing away instead. Returns new objects; the ones passed in stay as they are.
 * @param {{marks: Record<number, any>, who: Record<number, number[]>}} plan
 * @param {number[]} cells
 * @param {{person?: number|null, rub?: boolean}} [how]
 */
export function drawOver({ marks, who }, cells, { person = null, rub = false } = {}) {
  const next = { marks: { ...marks }, who: { ...who } };
  for (const cell of cells) {
    const names = next.who[cell] ?? [];
    if (person === null) {
      if (rub) delete next.marks[cell];
      else {
        next.marks[cell] = 'out';
        delete next.who[cell];
      }
    } else if (rub) next.who[cell] = names.filter((p) => p !== person);
    else {
      if (!names.includes(person)) next.who[cell] = [...names, person];
      delete next.marks[cell];
    }
  }
  return next;
}
