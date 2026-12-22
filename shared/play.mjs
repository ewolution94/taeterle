// What a half-played plan means: where somebody could still stand, which statements it already
// answers, and whether anything changed since it was last kept. No Svelte and no DOM, so the page
// and the tests read the same rules.

import { colOf, holds, people, rowOf } from './clues.mjs';

/** Free of furniture, and nobody else in its row or its column. */
export function canStandAt(scene, at, who, cell) {
  if (scene.objects.some((o) => o.cell === cell)) return false;
  return at.every(
    (c, p) => p === who || c < 0 || (rowOf(scene, c) !== rowOf(scene, cell) && colOf(scene, c) !== colOf(scene, cell)),
  );
}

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

/**
 * Where a statement stands on this plan: 'open' until everybody it names has a square, then
 * whether it 'holds' or is 'broken'.
 */
export function clueState(clue, scene, at) {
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

/** Nothing on it yet but the victim, who is there from the start. */
export const untouched = (plan, victim) =>
  plan.at.every((c, p) => p === victim || c < 0) && Object.keys(plan.marks).length === 0 && !names(plan);
