// Solving a case two ways.
//
// `countSolutions` is the machine's way: backtracking, used to prove a case has exactly one
// answer. `deduce` is a person's way: narrow everyone's possible cells with the clues and the
// one-per-row-and-column rule, over and over, and never guess. What `deduce` needs is what the
// case's difficulty is measured from, because "hard" means hard for a person, not for a CPU.

import { allowsPair, allowsUnary, beside, colOf, holds, isBlocked, isRule, isUnary, keepsOff, rowOf, roomOf, ruleCanHold } from './clues.mjs';

/** Every cell a person could stand on at all: not one with furniture, unless it's made to sit or lie on. */
export function openCells(scene) {
  const out = [];
  for (let c = 0; c < scene.n * scene.n; c++) if (!isBlocked(scene, c)) out.push(c);
  return out;
}

/** Each person's cells after their own clues, before anything about the others. */
function startingDomains(scene, castSize, clues) {
  const open = openCells(scene);
  // Asked for millions of times by the generator: only the few statements that say something about others are gone through per square.
  const about = clues.filter((c) => c.kind === 'only' || c.kind === 'free');
  return Array.from({ length: castSize }, (_, p) => {
    const mine = clues.filter((c) => c.who === p && isUnary(c));
    return open.filter((cell) => mine.every((c) => allowsUnary(c, scene, cell)) && !about.some((c) => keepsOff(c, scene, p, cell)));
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
  // What's said about everybody is asked at every step: a third person in a room settles it early.
  const rules = clues.filter(isRule);
  for (const clue of clues) {
    if (isUnary(clue) || isRule(clue)) continue;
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
      if (atLast[p].every((clue) => holds(clue, scene, pos)) && rules.every((rule) => ruleCanHold(rule, scene, pos))) step(i + 1);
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
 * What a rule about everybody lets a person cross off, from who is surely in a room and who may be. "Every
 * lounger is taken" says a lot: whoever is in a lounger's row or column is on that lounger.
 */
function applyRules(scene, rules, dom) {
  let changed = false;
  const drop = (p, gone) => {
    for (const cell of [...dom[p]]) if (gone(cell)) { dom[p].delete(cell); changed = true; }
  };
  const all = [...dom.keys()];
  const inside = (r) => (cell) => roomOf(scene, cell) === r;
  const sure = (r) => all.filter((p) => dom[p].size && [...dom[p]].every(inside(r)));
  const maybe = (r) => all.filter((p) => [...dom[p]].some(inside(r)));
  /** Somebody has to be in there: when only one can, they are. */
  const fill = (r) => {
    const can = maybe(r);
    if (can.length === 1) drop(can[0], (cell) => !inside(r)(cell));
  };
  for (const { kind, seat } of rules) {
    if (kind === 'taken') {
      for (const { cells } of scene.sits.filter((s) => s.kind === seat)) {
        const can = all.filter((p) => cells.some((c) => dom[p].has(c)));
        if (can.length === 1) drop(can[0], (cell) => !cells.includes(cell));
        if (cells.length > 1) continue;
        const [at] = cells;
        for (const p of all) drop(p, (cell) => cell !== at && (rowOf(scene, cell) === rowOf(scene, at) || colOf(scene, cell) === colOf(scene, at)));
      }
    }
    for (let r = 0; r < scene.rooms.length; r++) {
      const [certain, possible] = [sure(r), maybe(r)];
      if (kind === 'each') fill(r);
      if (kind === 'most' && certain.length >= 2) for (const p of possible) if (!certain.includes(p)) drop(p, inside(r));
      if (kind === 'paired') {
        if (possible.length === 1) drop(possible[0], inside(r));
        if (certain.length === 1 && possible.length === 2) for (const p of possible) drop(p, (cell) => !inside(r)(cell));
      }
    }
    if (kind === 'empty') {
      const rooms = scene.rooms.map((_, r) => r);
      const open = rooms.filter((r) => sure(r).length === 0);
      const empty = rooms.find((r) => maybe(r).length === 0);
      if (empty !== undefined) for (const r of open) if (r !== empty) fill(r);
      if (open.length === 1) for (const p of maybe(open[0])) drop(p, inside(open[0]));
    }
  }
  return changed;
}

/**
 * The way a person actually solves it: cross cells off until nothing more can be crossed off.
 * Never guesses. Returns the domains it got to, how many passes it took, and whether that was
 * enough.
 * @returns {{domains:number[][], rounds:number, solved:boolean, stuck:boolean}}
 */
export function deduce(scene, castSize, clues) {
  const dom = startingDomains(scene, castSize, clues).map((d) => new Set(d));
  const pairs = clues.filter((c) => !isUnary(c) && c.kind !== 'count' && !isRule(c));
  const rules = clues.filter(isRule);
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

    if (rules.length && applyRules(scene, rules, dom)) changed = true;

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
