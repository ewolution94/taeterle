// What's on the floor plan right now, and what this device remembers.
//
// Nothing goes to a server. localStorage keeps three things: which cases are solved, every case's
// plan as it stands (written on each move, so a closed tab or a phone that throws the page out
// loses nothing), and the save point somebody set themselves, to come back to after a guess.
// The shelf itself (public/cases.json) is the same for everybody.

import { sceneById, sceneOf, seasonOf } from '../../shared/scenes.mjs';
import { asHidden, holds, isBlocked } from '../../shared/clues.mjs';
import { killerOf } from '../../shared/solve.mjs';
import { canStandAt, clashes, clueState, drawOver, planFits, samePlan, squaresFor, strokeCells, untouched } from '../../shared/play.mjs';
import { isUnlocked, nextAfter } from '../../shared/shelf.mjs';
import { goTo, seasons } from './seasons.svelte';
import { helpFor, placesVictim, type Help } from './defaults';
import { fitted, readSaved, type Mark, type Progress, type Saved } from './saved';

export type { Mark, Progress };

export interface Clue {
  /** The last six are about everybody (`rules`), so they have no `who`. */
  kind: 'each' | 'empty' | 'paired' | 'most' | 'taken' | 'free' | 'room' | 'notroom' | 'col' | 'row' | 'beside' | 'count' | 'same' | 'apart' | 'ns' | 'ew' | 'on' | 'only';
  who?: number;
  other?: number;
  room?: number;
  col?: number;
  row?: number;
  obj?: number;
  d?: number;
  n?: number;
  seat?: string;
  killer?: boolean;
}

export type Rule = { kind: 'each' | 'empty' | 'paired' | 'most' | 'taken' | 'free'; seat?: string };

export interface Case {
  id: string;
  /** Set when the case was replaced under its id: the shelf's version then. */
  rev?: number;
  scene: string;
  difficulty: 'easy' | 'medium' | 'hard';
  seed: number;
  victim: number;
  killer: number;
  solution: number[];
  clues: Clue[];
  /** The island's: who is there, by their keys in the crowd (shared/island.mjs). */
  cast?: string[];
  /** What's said about everybody at once. */
  rules?: Rule[];
  /** On top of the clues, for whoever places the victim themselves. */
  more?: Clue[];
}

export interface Shelf {
  version: number;
  cases: Case[];
}

// v2 (2026-12-22): the shelf was generated again with the victim's square as a given, so every
// case changed under its old name; plans and ticks from v1 belong to puzzles that are gone.
const KEY = 'taeterle:v2';
const OLD_KEYS = ['taeterle:v1'];
const UNREAD_KEY = 'taeterle:v2:unread';
const ASSIST_KEY = 'taeterle:assist';
const VICTIM_KEY = 'taeterle:victim';
const PENCIL_KEY = 'taeterle:notes';

const EMPTY = (): Saved => ({ solved: [], progress: {}, saves: {} });

function stored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // blocked: the default decides
  }
}

try {
  for (const old of OLD_KEYS) localStorage.removeItem(old);
} catch {
  // blocked: nothing to clear
}

// A save this version can't read at all is put aside, once: the next move would write over it.
try {
  const text = stored(KEY);
  if (text && !readSaved(text) && stored(UNREAD_KEY) === null) localStorage.setItem(UNREAD_KEY, text);
} catch {
  // blocked or full: it stays where it is until the next move
}

const saved = $state<Saved>(readSaved(stored(KEY)) ?? EMPTY());

type Change = (all: Saved) => void;

/** Changes the device hasn't taken yet (a full storage), one per thing changed. */
const unkept = new Map<string, Change>();

/**
 * Change what's kept. Another tab may have solved a case since this one was opened, so the change goes on
 * top of what the device holds now, never the whole lot from this tab's memory. False when it isn't kept.
 */
function change(what: string, make: Change): boolean {
  unkept.set(what, make);
  const now = readSaved(stored(KEY)) ?? ($state.snapshot(saved) as Saved);
  for (const one of unkept.values()) one(now);
  Object.assign(saved, now);
  try {
    localStorage.setItem(KEY, JSON.stringify(now));
    unkept.clear();
    return true;
  } catch {
    return false; // not kept, still played; the next change tries again
  }
}

/** Another tab solved or moved something: the map here shows it too. */
addEventListener('storage', (event) => {
  if (event.key !== KEY) return;
  const now = readSaved(event.newValue);
  if (!now) return;
  for (const one of unkept.values()) one(now);
  Object.assign(saved, now);
});

const set = (plans: 'progress' | 'saves', id: string, plan: Progress | null) =>
  change(`${plans}:${id}`, (all) => {
    if (plan) all[plans][id] = plan;
    else delete all[plans][id];
  });

/** Everything the screen needs about the case being worked on. */
export const game = $state({
  /** null until cases.json has been read. */
  shelf: null as Shelf | null,
  caseId: null as string | null,
  /** A square per person, -1 for anyone not placed yet. */
  at: [] as number[],
  marks: {} as Record<number, Mark>,
  who: {} as Record<number, number[]>,
  /** The square whose note card is open. */
  asking: null as number | null,
  /** The next tap on a person names the killer. */
  naming: false,
  /** Taps cross squares off instead of placing people. */
  notes: false,
  /** The person waiting for a square. */
  picked: null as number | null,
  /** One setting for the whole app. */
  help: helpFor(stored(ASSIST_KEY)) as Help,
  /** The setting: cases begun from now on leave the victim to be placed. */
  placeVictim: placesVictim(stored(VICTIM_KEY)),
  /** This plan was begun that way. */
  hidden: false,
  accused: null as number | null,
  /** Checked, and nothing moved since: statements that don't fit are red, with the help off too. */
  checked: false,
  /** The case is solved and on show: the plan is the answer and nothing moves. */
  closed: false,
});

/** The plans before this one, for Undo. */
let past = $state.raw<Progress[]>([]);

/** Is this case on the map that's showing: the town's, or the island's? */
const isHere = (kase: Case) => seasonOf(sceneById(kase.scene)) === seasons.place;
/** The cases of the town, or of the island. */
export const casesHere = () => (game.shelf?.cases ?? []).filter(isHere);

/** The island's cases, once it's open: they go on the same shelf. False when they couldn't be read. */
export async function openIsland(): Promise<boolean> {
  if (game.shelf?.cases.some((k) => seasonOf(sceneById(k.scene)) === 'island')) return true;
  try {
    const response = await fetch('/island.json');
    if (!response.ok) return false;
    const { cases } = (await response.json()) as Shelf;
    if (!game.shelf) return false;
    openShelf({ ...game.shelf, cases: game.shelf.cases.filter((k) => seasonOf(sceneById(k.scene)) === 'town').concat(cases) });
    return true;
  } catch {
    return false;
  }
}

/** The island is shut again: its cases leave the shelf, what's solved and begun there stays on the device. */
export function closeIsland() {
  if (game.shelf) game.shelf = { ...game.shelf, cases: game.shelf.cases.filter((k) => seasonOf(sceneById(k.scene)) === 'town') };
  goTo('town');
}

/** The cases have arrived. A plan on a case that has been replaced since can't be finished any more. */
export function openShelf(shelf: Shelf) {
  for (const kase of shelf.cases) {
    for (const plans of ['progress', 'saves'] as const) {
      const plan = saved[plans][kase.id];
      if (!plan) continue;
      if (!planFits(plan, kase)) set(plans, kase.id, null);
    }
  }
  game.shelf = shelf;
}

export const theCase = () => game.shelf?.cases.find((k) => k.id === game.caseId) ?? null;
export const theScene = () => {
  const kase = theCase();
  return kase ? sceneOf(kase) : null;
};

/** The statements on the cards: a few more, and the victim's own, when they have to be placed too. */
export function statements(): Clue[] {
  const kase = theCase();
  return kase ? (game.hidden ? (asHidden(kase) as Clue[]) : [...kase.clues, ...((kase.rules ?? []) as Clue[])]) : [];
}

/** Who is on the plan from the start: the victim, or nobody (-1). */
const given = () => (game.hidden ? -1 : (theCase()?.victim ?? -1));

/** On the map the victim's room is marked, unless finding it is part of the case. */
export const victimIsGiven = (kase: Case) => {
  const plan = saved.progress[kase.id];
  return !(plan ? plan.hidden : game.placeVictim);
};

export const isSolved = (id: string) => saved.solved.includes(id);
/** On this map, and on the device. */
export const solvedCount = () => casesHere().filter((k) => isSolved(k.id)).length;
export const solvedEver = () => saved.solved.length;
export const solvedIds = () => saved.solved;
/** A case somebody started and left: worth offering to carry on with. */
export const inProgress = (id: string) => id in saved.progress;

/** Solving a case opens the next one of its difficulty in the building. */
export const unlocked = (kase: Case) =>
  !!game.shelf && isUnlocked(game.shelf, kase, saved.solved);

/** The cases left open, the latest first, with how many people are on the plan. */
export function openCases(): { kase: Case; placed: number; total: number }[] {
  return Object.entries(saved.progress)
    .sort((a, b) => (b[1].when ?? 0) - (a[1].when ?? 0))
    .flatMap(([id, plan]) => {
      const kase = casesHere().find((k) => k.id === id);
      return kase ? [{ kase, placed: plan.at.filter((c) => c >= 0).length, total: plan.at.length }] : [];
    });
}

/** What comes after the case solved last; for somebody new, the first there is. */
export function nextCase(): Case | null {
  if (!game.shelf) return null;
  const here = casesHere();
  const last = here.find((k) => k.id === saved.solved.findLast((id) => here.some((h) => h.id === id)));
  return last ? (nextAfter(game.shelf, last, saved.solved) as Case | null) : (here[0] ?? null);
}

function emptyPlan(kase: Case): Progress {
  const scene = sceneOf(kase);
  const at = new Array(scene.cast.length).fill(-1);
  // Where the body was found is a fact of the case, unless somebody wants to work that out too.
  if (!game.placeVictim) at[kase.victim] = kase.solution[kase.victim];
  return { at, marks: {}, who: {}, hidden: game.placeVictim };
}

/** A plan from the device, for the screen: a damaged one still has everybody on a square there is. */
const fit = (plan: Progress, kase: Case) => {
  const scene = sceneOf(kase);
  return fitted(plan, scene.cast.length, scene.n * scene.n, kase.victim, kase.solution[kase.victim]);
};

const current = (): Progress => ({ at: game.at.slice(), marks: { ...game.marks }, who: $state.snapshot(game.who), hidden: game.hidden, when: Date.now(), rev: theCase()?.rev });

function show(plan: Progress) {
  game.at = plan.at.slice();
  game.marks = { ...plan.marks };
  game.who = structuredClone($state.snapshot(plan.who ?? {}));
  game.hidden = plan.hidden ?? false;
  game.picked = null;
  game.asking = null;
  game.naming = false;
  game.checked = false;
}

/** Open a case: the plan somebody left, the answer if it's solved, otherwise a clean one. */
export function openCase(id: string) {
  const kase = game.shelf?.cases.find((k) => k.id === id);
  if (!kase) return;
  const left = saved.progress[id];
  // A case from a link brings its map with it.
  if (!isHere(kase)) goTo(seasonOf(sceneById(kase.scene)));
  game.caseId = id;
  game.closed = !left && isSolved(id);
  game.accused = game.closed ? kase.killer : null;
  game.notes = false;
  show(game.closed ? { at: kase.solution, marks: {} } : left ? fit(left, kase) : emptyPlan(kase));
  past = [];
}

export function closeCase() {
  game.caseId = null;
}

/** A solved case once more, from a clean plan. It stays solved. */
export function playAgain() {
  const kase = theCase();
  if (!kase) return;
  game.closed = false;
  game.accused = null;
  show(emptyPlan(kase));
  past = [];
}

/** The plan as it stands, written on every move. A clean plan isn't a case somebody started. */
function save(): boolean {
  const kase = theCase();
  if (!kase || game.closed) return false;
  const plan = current();
  return set('progress', kase.id, untouched(plan, given()) ? null : plan);
}

/** Before a move: remember the plan, so Undo can go back to it. */
function step() {
  past = [...past.slice(-199), current()];
}

export const canUndo = () => past.length > 0 && !game.closed;

export function undo() {
  const last = past.at(-1);
  if (!last || game.closed) return;
  past = past.slice(0, -1);
  show(last);
  save();
}

/** Is there anything on the plan the save point doesn't have? */
export const canSave = () => {
  const kase = theCase();
  if (!kase || game.closed || untouched(current(), given())) return false;
  const point = saved.saves[kase.id];
  return !point || !samePlan(point, current());
};

/** A save point: this plan, to come back to. False when the device keeps nothing. */
export function saveGame(): boolean {
  if (!game.caseId || game.closed) return false;
  set('saves', game.caseId, current());
  return save();
}

/** The save point, if there is one and the plan has moved on from it. */
export const canRestore = () => {
  const point = game.caseId ? saved.saves[game.caseId] : undefined;
  return !game.closed && !!point && !samePlan(point, current());
};

export function restoreSave() {
  const kase = theCase();
  const point = kase ? saved.saves[kase.id] : undefined;
  if (!kase || !point) return;
  step();
  show(fit(point, kase));
  save();
}

/** For every case begun from now on, and for the open one while its plan is still empty. */
export function setPlaceVictim(place: boolean) {
  const kase = theCase();
  const fresh = !!kase && !game.closed && untouched(current(), given());
  game.placeVictim = place;
  try {
    localStorage.setItem(VICTIM_KEY, place ? 'place' : 'given');
  } catch {
    // not kept, still applied
  }
  if (!fresh) return;
  show(emptyPlan(kase));
  past = [];
}

export function setHelp(help: Help) {
  game.help = help;
  try {
    localStorage.setItem(ASSIST_KEY, help);
  } catch {
    // not kept, still applied
  }
}

/** Nobody can stand on the furniture, and nobody shares a row or a column; without help, only what a pencil would mind. */
export function canStand(cell: number, who: number): boolean {
  const scene = theScene();
  if (!scene) return false;
  if (game.help === 'none') return !game.at.includes(cell) && !isBlocked(scene, cell);
  return canStandAt(scene, game.at, who, cell);
}

/** The squares the statements still allow the person who's picked, for the lighting. */
export function litCells(): Set<number> {
  const scene = theScene();
  const kase = theCase();
  if (!scene || !kase || game.picked === null || game.help !== 'full' || game.notes) return new Set();
  return squaresFor(scene, statements(), game.at, game.picked);
}

/** Where a statement stands on this plan: open, holds, or broken. */
export const stateOf = (clue: Clue): 'open' | 'holds' | 'broken' => {
  const scene = theScene();
  return scene ? (clueState(clue, scene, game.at) as 'open' | 'holds' | 'broken') : 'open';
};

export function pick(who: number) {
  const kase = theCase();
  if (!kase || game.closed || who === given()) return;
  game.picked = game.picked === who ? null : who;
}

export function placeAt(cell: number) {
  const who = game.picked;
  if (who === null || game.closed || !canStand(cell, who)) return;
  step();
  game.at[who] = cell;
  game.picked = null;
  game.checked = false;
  save();
}

export function liftFrom(cell: number) {
  const who = game.at.findIndex((c) => c === cell);
  if (who < 0 || game.closed || who === given()) return;
  step();
  game.at[who] = -1;
  game.picked = who;
  game.checked = false;
  save();
}

/** Free for a note: no furniture and nobody on it, or nobody would see it. */
export const canNote = (cell: number) =>
  !game.closed && !game.at.includes(cell) && !isBlocked(theScene(), cell);

/** This person could have stood here: noted, or rubbed out again. */
export function toggleNote(cell: number, who: number) {
  if (!canNote(cell)) return;
  step();
  const names = game.who[cell] ?? [];
  if (names.includes(who)) game.who[cell] = names.filter((p) => p !== who);
  else {
    game.who[cell] = [...names, who];
    delete game.marks[cell];
  }
  save();
}

/** Nobody stood here. It rubs out the names on the square; Undo has them. */
export function crossOut(cell: number) {
  if (!canNote(cell)) return;
  step();
  if (game.marks[cell] === 'out') delete game.marks[cell];
  else {
    game.marks[cell] = 'out';
    delete game.who[cell];
  }
  save();
}

/** A stroke of the pencil under way: where it began, and the notes as they were before it. */
let line: { from: number; to: number; person: number | null; rub: boolean; before: Progress } | null = null;

/**
 * The pencil comes down on a square. The first square decides the whole stroke: on a bare one it
 * writes, on one that has the mark already it rubs out.
 */
export function startStroke(cell: number) {
  if (!game.notes || !canNote(cell)) return false;
  const person = game.picked;
  const rub = person === null ? game.marks[cell] === 'out' : (game.who[cell] ?? []).includes(person);
  line = { from: cell, to: -1, person, rub, before: current() };
  strokeTo(cell);
  return true;
}

/** Drawn again from the start each time, so going back shortens the line. */
export function strokeTo(cell: number) {
  const scene = theScene();
  if (!line || !scene || cell === line.to) return;
  line.to = cell;
  const cells = strokeCells(scene.n, line.from, cell).filter(canNote);
  const next = drawOver({ marks: line.before.marks, who: line.before.who ?? {} }, cells, line);
  game.marks = next.marks;
  game.who = next.who;
}

/** The pencil is lifted: one stroke is one step for Undo. */
export function endStroke() {
  if (!line) return;
  past = [...past.slice(-199), line.before];
  line = null;
  save();
}

let shut = { cell: -1, at: 0 };

/** The note card for a square. The tap that has just put the card away isn't a new question. */
export function askNotes(cell: number) {
  if (!canNote(cell) || (shut.cell === cell && Date.now() - shut.at < 350)) return;
  game.asking = cell;
}

export function closeNotes(cell: number) {
  shut = { cell, at: Date.now() };
  if (game.asking === cell) game.asking = null;
}

/** Off the plan again, from the person's own card. */
export function lift(who: number) {
  if (game.at[who] >= 0) liftFrom(game.at[who]);
}

export function toggleNotes() {
  game.notes = !game.notes;
  game.picked = null;
}

/** True the first time the pencil is picked up on this device: it explains itself then, once. */
export function pencilIsNew(): boolean {
  try {
    if (localStorage.getItem(PENCIL_KEY)) return false;
    localStorage.setItem(PENCIL_KEY, 'seen');
    return true;
  } catch {
    return false; // it would come back every time
  }
}

/** Is there anything on the plan to start over from? */
export const canClear = () => {
  const kase = theCase();
  return !!kase && !game.closed && !untouched(current(), given());
};

export function clearPlan() {
  const kase = theCase();
  if (!kase || game.closed) return;
  step();
  show(emptyPlan(kase));
  save();
}

export const placedCount = () => game.at.filter((c) => c >= 0).length;
export const everybodyPlaced = () => game.at.length > 0 && game.at.every((c) => c >= 0);

/** Whoever shares a row or a column, on the plan as it stands. */
export function clashingNow(): Set<number> {
  const scene = theScene();
  return scene ? clashes(scene, game.at) : new Set();
}

/** The next tap on a person, on the plan or on a card, is the accusation. */
export function startNaming() {
  game.picked = null;
  game.notes = false;
  game.accused = null;
  game.naming = true;
}

/** Does the plan as it stands break any statement? Only asked once everybody is placed. */
export function planHolds(): boolean {
  const scene = theScene();
  const kase = theCase();
  if (!scene || !kase || !everybodyPlaced()) return false;
  return !clashingNow().size && statements().every((clue) => holds(clue, scene, game.at));
}

/**
 * How the plan stands, finished or not: how many statements it breaks (they turn red until the next
 * move), and whether that settles it. It reads the statements only, never the solution, so a
 * half-finished plan that breaks nothing can still be wrong.
 */
export function checkPlan(): { broken: number; clash: boolean; complete: boolean } {
  game.checked = true;
  return { clash: clashingNow().size > 0, broken: statements().filter((clue) => stateOf(clue) === 'broken').length, complete: everybodyPlaced() };
}

/** Who the plan as it stands says was alone with the victim. -1 when nobody is. */
export function killerOnThePlan(): number {
  const scene = theScene();
  const kase = theCase();
  if (!scene || !kase || !everybodyPlaced()) return -1;
  return killerOf(scene, game.at, kase.victim);
}

/**
 * The accusation. A case counts as solved only when the plan holds *and* the name is right: with
 * six suspects, a name on its own is a one-in-six guess, and the plan is the actual work.
 */
export function accuse(who: number) {
  const kase = theCase();
  if (!kase) return;
  game.accused = who;
  game.naming = false;
  if (who !== kase.killer || !planHolds()) return;
  change(`solved:${kase.id}`, (all) => {
    if (!all.solved.includes(kase.id)) all.solved.push(kase.id);
  });
  set('progress', kase.id, null);
  set('saves', kase.id, null);
  game.closed = true;
  game.picked = null;
  game.notes = false;
}

/** Right name, right plan. */
export const gotIt = () => {
  const kase = theCase();
  return !!kase && game.accused === kase.killer && planHolds();
};

/** Right name, but the plan underneath it breaks one of the statements. */
export const rightNameWrongPlan = () => {
  const kase = theCase();
  return !!kase && game.accused === kase.killer && !planHolds();
};
