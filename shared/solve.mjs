// Solving a case two ways.
//
// `countSolutions` is the machine's way: backtracking, used to prove a case has exactly one
// answer. `deduce` is a person's way: narrow everyone's possible cells with the clues and the
// one-per-row-and-column rule, over and over, and never guess. What `deduce` needs is what the
// case's difficulty is measured from, because "hard" means hard for a person, not for a CPU.

import { allowsPair, allowsUnary, beside, colOf, holds, isUnary, keepsOff, rowOf, roomOf } from './clues.mjs';

/** Every cell a person could stand on at all: not an object. */
export function openCells(scene) {
  const blocked = new Set(scene.objects.flatMap((o) => o.cells));
  const out = [];
  for (let c = 0; c < scene.n * scene.n; c++) if (!blocked.has(c)) out.push(c);
  return out;
}

/** Each person's cells after their own clues, before anything about the others. */
function startingDomains(scene, castSize, clues) {
  const open = openCells(scene);
  return Array.from({ length: castSize }, (_, p) => {
    const mine = clues.filter((c) => isUnary(c) && c.who === p);
    return open.filter((cell) => mine.every((c) => allowsUnary(c, scene, cell)) && !clues.some((c) => keepsOff(c, scene, p, cell)));
  });
}

/**
 * How many ways can the case be solved, up to `limit`? Two is all we ever need: one means the
 * case is fair, two means it isn't and the clues aren't enough.
 *
 * `budget` caps the squares it will try. A set of statements that are all about *other people*
 * ("two rows above Gemma") leaves everyone's possible squares wide open, and the search then
 * runs for minutes; such a case is thrown away rather than waited for, so both the generator
 * and CI stay quick. `exhausted: false` means the count is "at least this many", not the truth.
 * @returns {{count:number, first:number[]|null, exhausted:boolean}}
 */
export function countSolutions(scene, castSize, clues, limit = 2, budget = 400000) {
  const dom = startingDomains(scene, castSize, clues);
  if (dom.some((d) => d.length === 0)) return { count: 0, first: null, exhausted: true };

  // Hardest first: fewest cells to try, so the search gives up early.
  const order = [...dom.keys()].sort((a, b) => dom[a].length - dom[b].length);
  const rank = [];
  order.forEach((p, i) => (rank[p] = i));

  // A clue can only be checked once every person it names is placed, so it is tested at
  // whichever of them is placed last.
  const atLast = Array.from({ length: castSize }, () => []);
  for (const clue of clues) {
    if (isUnary(clue)) continue;
    const named = clue.kind === 'count' ? [...Array(castSize).keys()] : [clue.who, clue.other];
    const last = named.reduce((m, p) => (rank[p] > rank[m] ? p : m), named[0]);
    atLast[last].push(clue);
  }

  const pos = new Array(castSize).fill(-1);
  const usedRow = new Set();
  const usedCol = new Set();
  let count = 0;
  let first = null;
  let left = budget;

  const step = (i) => {
    if (count >= limit || left <= 0) return;
    if (i === castSize) {
      count++;
      if (!first) first = pos.slice();
      return;
    }
    const p = order[i];
    for (const cell of dom[p]) {
      const r = rowOf(scene, cell);
      const c = colOf(scene, cell);
      if (usedRow.has(r) || usedCol.has(c)) continue;
      if (--left <= 0) return;
      pos[p] = cell;
      usedRow.add(r);
      usedCol.add(c);
      if (atLast[p].every((clue) => holds(clue, scene, pos))) step(i + 1);
      usedRow.delete(r);
      usedCol.delete(c);
      pos[p] = -1;
      if (count >= limit || left <= 0) return;
    }
  };
  step(0);
  return { count, first, exhausted: left > 0 };
}

/**
 * The way a person actually solves it: cross cells off until nothing more can be crossed off.
 * Never guesses. Returns the domains it got to, how many passes it took, and whether that was
 * enough.
 * @returns {{domains:number[][], rounds:number, solved:boolean, stuck:boolean}}
 */
export function deduce(scene, castSize, clues) {
  const dom = startingDomains(scene, castSize, clues).map((d) => new Set(d));
  const pairs = clues.filter((c) => !isUnary(c) && c.kind !== 'count');
  const counts = clues.filter((c) => c.kind === 'count');
  let rounds = 0;

  for (;;) {
    let changed = false;
    rounds++;

    // A clue about two people: drop a cell that no cell of the other person can go with.
    for (const clue of pairs) {
      for (const [who, otherWho] of [[clue.who, clue.other], [clue.other, clue.who]]) {
        for (const cell of [...dom[who]]) {
          let supported = false;
          for (const otherCell of dom[otherWho]) {
            if (otherCell === cell) continue;
            if (allowsPair(clue, scene, who, cell, otherCell)) { supported = true; break; }
          }
          if (!supported) { dom[who].delete(cell); changed = true; }
        }
      }
    }

    // "Shares the room with one other": a room that is too full already, or can't fill up, is out. Once
    // the room is certain, whoever is one too many has to go elsewhere, and whoever is needed stays.
    for (const { who, n } of counts) {
      const others = [...dom.keys()].filter((p) => p !== who);
      const rooms = () => [...new Set([...dom[who]].map((cell) => roomOf(scene, cell)))];
      const sure = (room) => others.filter((p) => [...dom[p]].every((cell) => roomOf(scene, cell) === room));
      const maybe = (room) => others.filter((p) => [...dom[p]].some((cell) => roomOf(scene, cell) === room));
      const drop = (p, gone) => {
        for (const cell of [...dom[p]]) if (gone(roomOf(scene, cell))) { dom[p].delete(cell); changed = true; }
      };
      for (const room of rooms()) if (sure(room).length > n || maybe(room).length < n) drop(who, (r) => r === room);
      const [room, more] = rooms();
      if (room === undefined || more !== undefined) continue;
      const [inside, possible] = [sure(room), maybe(room)];
      if (inside.length === n) for (const p of possible) if (!inside.includes(p)) drop(p, (r) => r === room);
      if (possible.length === n) for (const p of possible) drop(p, (r) => r !== room);
    }

    // One person per row and per column.
    for (let p = 0; p < castSize; p++) {
      if (dom[p].size !== 1) continue;
      const [cell] = dom[p];
      for (let q = 0; q < castSize; q++) {
        if (q === p) continue;
        for (const other of [...dom[q]]) {
          if (rowOf(scene, other) === rowOf(scene, cell) || colOf(scene, other) === colOf(scene, cell)) {
            dom[q].delete(other);
            changed = true;
          }
        }
      }
    }

    // Every row and every column holds exactly one person, so if only one person can be in a
    // row, that row is theirs — the "hidden single" of sudoku, and the step that makes a case
    // feel clever rather than tedious.
    for (const axis of [rowOf, colOf]) {
      for (let line = 0; line < scene.n; line++) {
        const can = [];
        for (let p = 0; p < castSize; p++) {
          for (const cell of dom[p]) if (axis(scene, cell) === line) { can.push(p); break; }
        }
        if (can.length !== 1) continue;
        const p = can[0];
        for (const cell of [...dom[p]]) if (axis(scene, cell) !== line) { dom[p].delete(cell); changed = true; }
      }
    }

    if (!changed) break;
    if (rounds > 60) break;
    if (dom.some((d) => d.size === 0)) break;
  }

  const solved = dom.every((d) => d.size === 1);
  return { domains: dom.map((d) => [...d]), rounds, solved, stuck: !solved };
}

/** easy → expert, from what `deduce` needed. A case that needs a guess is expert, always. */
export function difficultyOf(scene, castSize, clues) {
  const { solved, rounds } = deduce(scene, castSize, clues);
  if (!solved) return 'expert';
  if (rounds <= 3) return 'easy';
  if (rounds <= 5) return 'medium';
  return 'hard';
}

/** Who was left alone in a room with the victim — the answer to the case. */
export function killerOf(scene, pos, victim) {
  const room = roomOf(scene, pos[victim]);
  const together = [];
  for (let p = 0; p < pos.length; p++) if (p !== victim && roomOf(scene, pos[p]) === room) together.push(p);
  return together.length === 1 ? together[0] : -1;
}

export { beside };
