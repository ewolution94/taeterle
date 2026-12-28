// Making a case.
//
// A solution comes first: everyone on a square, one per row and one per column, nobody on an
// object. Then every true statement about it is written down, and statements are thrown away
// one at a time for as long as the case still has exactly one solution. What survives is the
// case — the fewest statements that still pin everything down.
//
// The victim is drawn on the plan from the start, so the victim's square is a given, not a
// statement: the generator and both solvers are handed it (`givens`) and nothing is spent on
// telling the player what they can already see. Somebody who'd rather place the victim too gets the same
// case with a statement or two more (`more`, `asHidden`).
//
// Random, but never surprising: the generator takes a seed, so the same seed always makes the
// same case and `tools/cases.mjs` can be run again without the whole shelf changing.

import { COLS, RULES, allowsUnary, asHidden, beside, colOf, holds, isSeat, isUnary, keepsOff, rowOf, roomOf, ruleCanHold } from './clues.mjs';
import { countSolutions, deduce, difficultyOf, killerOf, openCells } from './solve.mjs';
import { ORDER } from './shelf.mjs';

/** A small, fast, seeded generator. The same seed gives the same case, on any machine. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const shuffled = (list, rnd) => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/**
 * How much we want to keep a kind of statement when thinning them out. A scene is a place, so the
 * statements that describe the place ("beside the stove", "in the Kitchen") are what's worth
 * keeping; bare coordinates and double negatives are the filler that goes first.
 */
const KEEP = { only: 11, on: 10, beside: 10, room: 9, count: 8, same: 7, col: 6, row: 6, apart: 3, notroom: 2, ns: 1, ew: 1 };

/** A statement that pins somebody down on its own, with nobody else's square needed. */
const pinsAlone = (c) => ['on', 'only', 'beside', 'room', 'col', 'row'].includes(c.kind);
/** A statement that only means something next to another person's square. */
const RELATIONAL = new Set(['ns', 'ew', 'same', 'apart', 'count']);

/** The victim's row and column: on the plan from the start, so every solver is told them. */
export function givens(scene, victim, solution) {
  return [
    { kind: 'row', who: victim, row: rowOf(scene, solution[victim]) },
    { kind: 'col', who: victim, col: colOf(scene, solution[victim]) },
  ];
}

/** The statements of a case as the player has them: the givens plus what is written down. */
export const asPlayed = (scene, kase) => givens(scene, kase.victim, kase.solution).concat(kase.rules ?? [], kase.clues);

/**
 * Does a statement come from the victim or lean on where they are? They're on the plan from the start, so it
 * would be a row or a column in other words, and a dead witness (a player, 2026-12-28). Only the statements for
 * placing the victim yourself (`more`) may lean on them.
 */
const aboutVictim = (c, victim) => c.who === victim || c.other === victim;

/**
 * The statements a case needs on top when the victim's square isn't given: as few as will do, at the
 * case's own difficulty if that can be had, about the place rather than about coordinates, never the
 * victim's own, and nobody with more than three on their card.
 */
export function moreFor(scene, kase, difficulty = kase.difficulty) {
  const castSize = scene.cast.length;
  const base = asHidden({ ...kase, more: [] });
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const all = everyClue(scene, castSize, kase.solution)
    .filter((c) => c.who !== kase.victim && c.kind !== 'notroom' && !(c.kind === 'same' && c.other === kase.victim))
    .filter((c) => !base.some((b) => same(b, c)))
    .sort((x, y) => KEEP[y.kind] - KEEP[x.kind]);
  const said = (set, who) => set.filter((c) => c.who === who).length;
  let best = null;
  const weigh = (more) => {
    const set = base.concat(more);
    if (more.some((c) => said(set, c.who) > 3)) return;
    const level = difficultyOf(scene, castSize, set);
    if (level === 'expert') return;
    // Few statements first, then the right difficulty, then nobody's card longer than it has to be.
    const off = Math.abs(ORDER.indexOf(level) - ORDER.indexOf(difficulty));
    const cost = off * 100 + more.length * 20 + more.reduce((s, c) => s + said(set, c.who) * 4 - KEEP[c.kind], 0);
    if (best && cost >= best.cost) return;
    const found = countSolutions(scene, castSize, set, 2);
    if (found.exhausted && found.count === 1) best = { cost, more };
  };
  weigh([]);
  // Statements that lean on the victim only when the others don't get there.
  for (const pool of [all.filter((c) => c.other !== kase.victim && c.kind !== 'apart'), all]) {
    if (best && best.cost < 100) break;
    for (const c of pool) weigh([c]);
    if (best && best.cost < 40) break;
    for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) weigh([pool[i], pool[j]]);
  }
  // Three only where two are never enough: one more on top of every pair would take minutes a case.
  if (!best) {
    const pool = all.filter((c) => c.kind !== 'apart').slice(0, 26);
    for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) for (let k = j + 1; k < pool.length; k++) weigh([pool[i], pool[j], pool[k]]);
  }
  return best?.more ?? null;
}

/** What rewording a case has to keep to: one answer, its difficulty, no statement needless, no name given away. */
function rulesFor(scene, kase) {
  const castSize = scene.cast.length;
  const given = givens(scene, kase.victim, kase.solution).concat(kase.rules ?? []);
  const single = (clues) => {
    const found = countSolutions(scene, castSize, given.concat(clues), 2);
    return found.exhausted && found.count === 1;
  };
  const fits = (clues) =>
    readsWell(clues, castSize, kase.victim) &&
    !givesAway(scene, { ...kase, clues }) &&
    difficultyOf(scene, castSize, given.concat(clues)) === kase.difficulty;
  // A new statement can say more than what it replaced: whatever that makes needless goes, the plainest first.
  const trim = (clues) => {
    let kept = clues;
    for (const c of clues.toSorted((a, b) => KEEP[a.kind] - KEEP[b.kind])) {
      const without = kept.filter((other) => other !== c);
      if (single(without)) kept = without;
    }
    return kept;
  };
  return { single, fits, trim };
}

/**
 * Put the seats to use in a case from before there were any: a statement of somebody who is on one makes
 * way for the seat, if the case still has its one answer and its difficulty without it. Up to two of them.
 */
export function useSeats(scene, kase) {
  const castSize = scene.cast.length;
  const { single, fits, trim } = rulesFor(scene, kase);
  let clues = kase.clues;
  const seats = everyClue(scene, castSize, kase.solution, kase.victim).filter((c) => c.kind === 'on' || c.kind === 'only');
  for (const seat of seats.slice(0, 2)) {
    if (clues.some((c) => c.who === seat.who && (c.kind === 'on' || c.kind === 'only'))) continue;
    // Their own statements first, and the plainest of those before one about the place.
    const order = [...clues.keys()].sort(
      (a, b) => Number(clues[a].who !== seat.who) - Number(clues[b].who !== seat.who) || KEEP[clues[a].kind] - KEEP[clues[b].kind],
    );
    for (const i of order) {
      if (clues[i].kind === 'on' || clues[i].kind === 'only') continue;
      const trial = clues.slice();
      if (clues[i].who === seat.who) trial[i] = seat;
      else {
        if (clues.filter((c) => c.who === seat.who).length > 1) continue;
        trial.splice(i, 1);
        trial.push(seat);
      }
      if (!single(trial)) continue;
      const kept = trim(trial);
      if (!kept.includes(seat) || !fits(kept)) continue;
      clues = kept;
      break;
    }
  }
  return clues === kase.clues ? kase : { ...kase, clues };
}

/**
 * A building changed under a case (a bed grew by a square) and nobody stands in the way, or a statement isn't
 * one we'd make any more (about the victim): the same answer, with as many of its statements as still hold together. The case itself when there's nothing to do, null
 * when no wording will do.
 */
export function mend(scene, kase) {
  // No other words help against a rule that does the work itself.
  if (kase.rules?.length && rulesTooMuch(scene, kase.solution[kase.victim], kase.rules)) return null;
  const castSize = scene.cast.length;
  const { single, fits, trim } = rulesFor(scene, kase);
  if (!kase.solution.every((c) => openCells(scene).includes(c))) return null;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const base = kase.clues.filter((c) => holds(c, scene, kase.solution) && !aboutVictim(c, kase.victim));
  // How many shared a room is something only the cases with the victim to place talk about.
  const pool = everyClue(scene, castSize, kase.solution, kase.victim).filter((c) => c.kind !== 'count' && !base.some((b) => same(b, c)));
  let best = null;
  const weigh = (clues) => {
    if (!single(clues)) return;
    const kept = trim(clues);
    if (!fits(kept)) return;
    const cost = base.filter((c) => !kept.includes(c)).length * 20 - kept.reduce((s, c) => s + (base.includes(c) ? 0 : KEEP[c.kind] - 20), 0);
    if (!best || cost < best.cost) best = { cost, clues: kept };
  };
  weigh(base);
  if (!best) for (const c of pool) weigh([...base, c]);
  if (!best) for (const out of base) for (const c of pool) weigh([...base.filter((b) => b !== out), c]);
  if (!best) for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) weigh([...base, pool[i], pool[j]]);
  if (!best) for (const out of base) for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) weigh([...base.filter((b) => b !== out), pool[i], pool[j]]);
  if (!best) return null;
  return best.clues.length === kase.clues.length && best.clues.every((c) => kase.clues.includes(c)) ? kase : { ...kase, clues: best.clues };
}

/** A legal placement: one person per row and per column, nobody standing on an object. */
export function randomPlacement(scene, castSize, rnd, tries = 20000) {
  const open = new Set(openCells(scene));
  const lines = [...Array(scene.n).keys()];
  for (let t = 0; t < tries; t++) {
    const rows = shuffled(lines, rnd).slice(0, castSize);
    const cols = shuffled(lines, rnd).slice(0, castSize);
    const pos = rows.map((r, i) => r * scene.n + cols[i]);
    if (pos.every((c) => open.has(c))) return pos;
  }
  return null;
}

/** Every true statement about this placement, but for those about the victim if there is one. The case is cut from these. */
export function everyClue(scene, castSize, pos, victim = -1) {
  const out = [];
  const add = (clue) => {
    if (aboutVictim(clue, victim)) return;
    out.push(clue);
  };
  for (let p = 0; p < castSize; p++) {
    const myRoom = roomOf(scene, pos[p]);
    add({ kind: 'room', who: p, room: myRoom });
    add({ kind: 'col', who: p, col: colOf(scene, pos[p]) });
    add({ kind: 'row', who: p, row: rowOf(scene, pos[p]) });
    for (let o = 0; o < scene.objects.length; o++) if (beside(scene, pos[p], o)) add({ kind: 'beside', who: p, obj: o });
    const seat = scene.sits.find((s) => s.cells.includes(pos[p]))?.kind;
    if (seat) add({ kind: pos.some((c, q) => q !== p && isSeat(scene, c, seat)) ? 'on' : 'only', who: p, seat });
    for (let r = 0; r < scene.rooms.length; r++) if (r !== myRoom) add({ kind: 'notroom', who: p, room: r });
    let mates = 0;
    for (let q = 0; q < castSize; q++) if (q !== p && roomOf(scene, pos[q]) === myRoom) mates++;
    add({ kind: 'count', who: p, n: mates });
    for (let q = 0; q < castSize; q++) {
      if (q === p) continue;
      const dr = rowOf(scene, pos[p]) - rowOf(scene, pos[q]);
      const dc = colOf(scene, pos[p]) - colOf(scene, pos[q]);
      if (dr !== 0) add({ kind: 'ns', who: p, other: q, d: dr });
      if (dc !== 0) add({ kind: 'ew', who: p, other: q, d: dc });
      add(roomOf(scene, pos[q]) === myRoom ? { kind: 'same', who: p, other: q } : { kind: 'apart', who: p, other: q });
    }
  }
  return out;
}

/** Throw statements away, cheapest first, for as long as the case still has one answer. */
export function thin(scene, castSize, clues, rnd, given = []) {
  let kept = shuffled(clues, rnd).sort((a, b) => KEEP[b.kind] - KEEP[a.kind]);
  for (let i = kept.length - 1; i >= 0; i--) {
    const without = kept.slice(0, i).concat(kept.slice(i + 1));
    const found = countSolutions(scene, castSize, given.concat(without), 2);
    // Out of budget means we can't say it's still fair, so the statement stays.
    if (found.exhausted && found.count === 1) kept = without;
  }
  return kept;
}

/**
 * Make a thinned case harder, if it can be done.
 *
 * Difficulty here is not how many statements there are, it's how many of them can be read on
 * their own. So: take one that can ("Thea is in column C") away, and put statements about
 * *other people* in its place ("Thea is two rows above Ivo") until the case has one answer again.
 * The puzzle is the same size and the same solution, but now it has to be chained.
 *
 * Only one statement is swapped at a time, so the rest keep everyone's possible squares few and
 * the solver stays quick — thinning relational-first instead leaves the board wide open and the
 * search runs for minutes.
 */
export function harden(scene, castSize, kept, all, rnd, swaps = 2, given = []) {
  const pool = all.filter((c) => RELATIONAL.has(c.kind));
  let set = kept.slice();
  for (let s = 0; s < swaps; s++) {
    let moved = false;
    for (const victim of shuffled(set.filter(pinsAlone), rnd)) {
      // Something about the place has to stay, or the case stops being about a scene at all.
      if (set.filter(pinsAlone).length <= 2) break;
      const about = shuffled(pool.filter((c) => c.who === victim.who || c.other === victim.who), rnd);
      let trial = set.filter((c) => c !== victim);
      for (let step = 0; step <= 3; step++) {
        const found = countSolutions(scene, castSize, given.concat(trial), 2);
        if (!found.exhausted) break;
        if (found.count === 1) { set = trial; moved = true; break; }
        const next = about.find((c) => !trial.includes(c));
        if (!next || trial.length >= castSize + 3) break;
        trial = trial.concat([next]);
      }
      if (moved) break;
    }
    if (!moved) break;
  }
  // The swap can leave something that was only needed before, so thin once more.
  for (let i = set.length - 1; i >= 0; i--) {
    const without = set.slice(0, i).concat(set.slice(i + 1));
    const found = countSolutions(scene, castSize, given.concat(without), 2);
    if (found.exhausted && found.count === 1) set = without;
  }
  return set;
}

/**
 * Bring a case down to a difficulty: say a little more, one statement at a time, each time the one that helps a
 * person furthest. The island's larger casts come out of `thin` as cases for a guess more often than not; what's
 * added here isn't needed for the one answer, only for getting there without guessing.
 */
export function soften(scene, castSize, kept, all, difficulty, given = []) {
  const goal = ORDER.indexOf(difficulty);
  const pool = all.filter((c) => KEEP[c.kind] >= 6 && !kept.includes(c));
  let set = kept;
  for (;;) {
    const level = difficultyOf(scene, castSize, given.concat(set));
    if (level !== 'expert' && ORDER.indexOf(level) <= goal) return level === difficulty ? set : null;
    if (set.length >= castSize + 3) return null;
    let best = null;
    for (const c of pool) {
      if (set.includes(c) || set.filter((x) => x.who === c.who).length > 1 || set.filter((x) => x.kind === c.kind).length > 2) continue;
      const { solved, rounds, domains } = deduce(scene, castSize, given.concat(set, c));
      const left = domains.reduce((n, d) => n + d.length, 0);
      const cost = (solved ? 0 : 1000) + left * 4 + rounds;
      if (!best || cost < best.cost) best = { cost, c };
    }
    if (!best) return null;
    set = set.concat(best.c);
  }
}

/** A case nobody would enjoy: all one kind of statement, or one with nothing about the place. */
function readsWell(clues, castSize, victim) {
  const kinds = {};
  for (const c of clues) kinds[c.kind] = (kinds[c.kind] ?? 0) + 1;
  if (Object.keys(kinds).length < 4) return false;
  if (Math.max(...Object.values(kinds)) > 3) return false;
  if (!clues.some((c) => c.kind === 'room' || c.kind === 'beside')) return false;
  const named = new Set();
  for (const c of clues) {
    named.add(c.who);
    if (c.other !== undefined) named.add(c.other);
  }
  // Everybody but the victim, who is already on the plan, has to come up at least once.
  for (let p = 0; p < castSize; p++) if (p !== victim && !named.has(p)) return false;
  return true;
}

/**
 * Does the case name its killer before anybody is placed? The victim is on the plan from the start,
 * and only the killer is in that room. So nobody's own statements may leave them nowhere but the
 * victim's room ("beside the bookcase", with the body in the library), no statement may put somebody
 * in the same room as the victim, and at least two people have to be possible there: with one, the
 * others' cards rule themselves out and the name is left over.
 */
export function givesAway(scene, kase) {
  const castSize = scene.cast.length;
  const body = kase.solution[kase.victim];
  const room = roomOf(scene, body);
  if (kase.clues.some((c) => c.kind === 'same' && (c.who === kase.victim || c.other === kase.victim))) return true;
  const free = openCells(scene).filter((c) => rowOf(scene, c) !== rowOf(scene, body) && colOf(scene, c) !== colOf(scene, body));
  const said = kase.clues.concat(kase.rules ?? []);
  let possible = 0;
  for (let p = 0; p < castSize; p++) {
    if (p === kase.victim) continue;
    const mine = kase.clues.filter((c) => c.who === p && isUnary(c));
    const cells = free.filter((cell) => mine.every((c) => allowsUnary(c, scene, cell)) && !said.some((c) => keepsOff(c, scene, p, cell)));
    if (cells.every((cell) => roomOf(scene, cell) === room)) return true;
    if (cells.some((cell) => roomOf(scene, cell) === room)) possible++;
  }
  return possible < 2;
}

/** Everyone in one room is no scene; so is a scene with most of its rooms empty. */
function spreadOut(scene, castSize, pos, empty = 1) {
  const counts = scene.rooms.map((_, r) => {
    let n = 0;
    for (let p = 0; p < castSize; p++) if (roomOf(scene, pos[p]) === r) n++;
    return n;
  });
  return Math.max(...counts) <= 3 && counts.filter((c) => c === 0).length <= empty;
}

/**
 * Everything that could be said about everybody at once in this arrangement. A rule about a kind of seat
 * needs at least two of them, or it's a statement about one square.
 */
export function everyRule(scene, pos) {
  const seats = [...new Set(scene.sits.map((s) => s.kind))].filter((kind) => scene.sits.filter((s) => s.kind === kind).length > 1);
  return Object.keys(RULES)
    .flatMap((kind) => (kind === 'taken' || kind === 'free' ? seats.map((seat) => ({ kind, seat })) : [{ kind }]))
    .filter((rule) => ruleCanHold(rule, scene, pos));
}

/**
 * One case, or null if this seed didn't produce a good one in `attempts` tries.
 * @param {object} scene a prepared scene
 * @param {{seed:number, difficulty?:string, attempts?:number, rule?:string}} options `rule`: the kind of rule
 *   about everybody (`taken`, or `taken:lounger`) the case has to have, and need: without it there'd be more than one answer
 */
export function makeCase(scene, { seed, difficulty = null, attempts = 400, swaps = null, rule = null }) {
  const rnd = mulberry32(seed);
  // Easy cases are left as they're thinned; the harder ones have statements swapped for ones
  // that have to be chained (`harden`).
  const wantSwaps = swaps ?? { easy: 0, medium: 1, hard: 2, expert: 3 }[difficulty ?? 'easy'];
  const castSize = scene.cast.length;
  let misses = 0;
  for (let t = 0; t < attempts; t++) {
    const pos = randomPlacement(scene, castSize, rnd);
    if (!pos) continue;
    // Few arrangements happen to keep a rule, and asking is quick: those that don't aren't an attempt.
    const rules = rule ? shuffled(everyRule(scene, pos).filter((r) => r.kind === rule || `${r.kind}:${r.seat}` === rule), rnd).slice(0, 1) : [];
    if (rule && !rules.length) {
      if (++misses < 4000) t--;
      continue;
    }
    // Nobody alone anywhere means fewer rooms in use.
    if (!spreadOut(scene, castSize, pos, rule === 'paired' ? scene.rooms.length - 3 : 1)) continue;
    const victim = Math.floor(rnd() * castSize);
    const killer = killerOf(scene, pos, victim);
    if (killer < 0) continue;
    if (rules.length && rulesTooMuch(scene, pos[victim], rules)) continue;
    const given = givens(scene, victim, pos).concat(rules);
    const all = everyClue(scene, castSize, pos, victim);
    const whole = countSolutions(scene, castSize, given.concat(all), 2);
    if (!whole.exhausted || whole.count !== 1) continue;
    let clues = thin(scene, castSize, all, rnd, given);
    if (wantSwaps > 0) clues = harden(scene, castSize, clues, all, rnd, wantSwaps, given);
    if (scene.season && difficulty) clues = soften(scene, castSize, clues, all, difficulty, given);
    if (!clues) continue;
    if (clues.length < Math.max(5, castSize - (rule || scene.season ? 2 : 1)) || clues.length > castSize + 3) continue;
    if (!readsWell(clues, castSize, victim)) continue;
    // A case we can't check quickly is a case we don't ship: CI verifies every one of them.
    const final = countSolutions(scene, castSize, given.concat(clues), 2);
    if (!final.exhausted || final.count !== 1) continue;
    if (rule && countSolutions(scene, castSize, givens(scene, victim, pos).concat(clues), 2).count < 2) continue;
    const level = difficultyOf(scene, castSize, given.concat(clues));
    if (difficulty && level !== difficulty) continue;
    if (givesAway(scene, { victim, solution: pos, clues, rules })) continue;
    return {
      scene: scene.id,
      seed,
      victim,
      killer,
      solution: pos,
      clues,
      ...(rules.length && { rules }),
      difficulty: level,
      rounds: deduce(scene, castSize, given.concat(clues)).rounds,
    };
  }
  return null;
}

/** So many ways to fill the squares are left, at least, once a rule about everybody has been read: by the size of the plan. */
export const WAYS = { 6: 12, 7: 18, 8: 30, 9: 60 };

/**
 * Does a rule about everybody do too much of the work? "Every chair is taken", with three chairs and six
 * people to place, says where half of them are, and the rows and columns say most of the rest: then it's
 * only about who. `deduce` doesn't notice, it counts steps. So people aside, just the squares: with the victim
 * and the rule there have to be enough of them left (WAYS), and full seats may hold a third of the others at most.
 */
export function rulesTooMuch(scene, victimAt, rules) {
  for (const rule of rules) {
    if (rule.kind !== 'taken') continue;
    const held = scene.sits.filter((s) => s.kind === rule.seat && !s.cells.includes(victimAt)).length;
    if (held * 3 > scene.n - 1) return true;
  }
  const open = openCells(scene);
  const byRow = Array.from({ length: scene.n }, (_, row) =>
    open.filter((c) => rowOf(scene, c) === row && (c === victimAt || (row !== rowOf(scene, victimAt) && colOf(scene, c) !== colOf(scene, victimAt)))),
  );
  const enough = WAYS[scene.n];
  const pos = [];
  let ways = 0;
  const fill = (row, used) => {
    if (row === scene.n) return void (rules.every((rule) => ruleCanHold(rule, scene, pos)) && ways++);
    for (const cell of byRow[row]) {
      const col = 1 << colOf(scene, cell);
      if (used & col) continue;
      pos.push(cell);
      fill(row + 1, used | col);
      pos.pop();
      if (ways >= enough) return;
    }
  };
  fill(0, 0);
  return ways < enough;
}

/** Is this case still sound? What `tools/verify-cases.mjs` asks of everything we ship. */
export function checkCase(scene, kase) {
  const castSize = scene.cast.length;
  const problems = [];
  const open = new Set(openCells(scene));
  if (kase.solution.length !== castSize) problems.push('the solution is not one square per person');
  if (new Set(kase.solution.map((c) => rowOf(scene, c))).size !== castSize) problems.push('two people share a row');
  if (new Set(kase.solution.map((c) => colOf(scene, c))).size !== castSize) problems.push('two people share a column');
  if (!kase.solution.every((c) => open.has(c))) problems.push('somebody stands on an object');
  if (killerOf(scene, kase.solution, kase.victim) !== kase.killer) problems.push('the killer is not the one alone with the victim');
  if (kase.clues.some((c) => aboutVictim(c, kase.victim))) problems.push('a statement is about the victim, who is on the plan already');
  if (new Set(scene.cast.map((p) => p.name[0])).size !== castSize) problems.push('two people share an initial');
  if (givesAway(scene, kase)) problems.push('the killer can be named before anybody is placed');
  for (const one of kase.rules ?? []) {
    if (!ruleCanHold(one, scene, kase.solution)) problems.push('a rule about everybody is not true');
    if (countSolutions(scene, castSize, asPlayed(scene, { ...kase, rules: kase.rules.filter((r) => r !== one) }), 2).count < 2) problems.push('a rule about everybody is not needed');
  }
  if (kase.rules?.length && rulesTooMuch(scene, kase.solution[kase.victim], kase.rules)) problems.push('a rule about everybody says too much');
  const played = asPlayed(scene, kase);
  const found = countSolutions(scene, castSize, played, 2);
  if (found.count !== 1) problems.push(found.count === 0 ? 'the statements contradict each other' : 'more than one answer fits');
  if (found.first && found.first.some((c, p) => c !== kase.solution[p])) problems.push('the one answer is not the solution we stored');
  if (difficultyOf(scene, castSize, played) !== kase.difficulty) problems.push('the difficulty is not what it was generated as');
  if (kase.more) {
    const hidden = countSolutions(scene, castSize, asHidden(kase), 2);
    if (!hidden.exhausted || hidden.count !== 1) problems.push('with the victim to place, more than one answer fits');
    else if (hidden.first.some((c, p) => c !== kase.solution[p])) problems.push('with the victim to place, the answer is another one');
    if (difficultyOf(scene, castSize, asHidden(kase)) === 'expert') problems.push('with the victim to place, it takes a guess');
    if (kase.more.some((c) => c.who === kase.victim)) problems.push('the victim says more than whom they were alone with');
  }
  return problems;
}

export { COLS };
