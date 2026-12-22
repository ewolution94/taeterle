// What's on the floor plan right now, and what this device remembers.
//
// Nothing goes to a server: which cases are solved, and the one you left half done, live in
// localStorage. The shelf itself (public/cases.json) is the same for everybody.

import { sceneById } from '../../shared/scenes.mjs';
import { holds } from '../../shared/clues.mjs';
import { killerOf } from '../../shared/solve.mjs';
import { caseOfTheDay } from '../../shared/shelf.mjs';
import { assistFor } from './defaults';

export type Mark = 'out' | 'maybe';

export interface Clue {
  kind: 'room' | 'notroom' | 'col' | 'row' | 'beside' | 'count' | 'same' | 'apart' | 'ns' | 'ew';
  who: number;
  other?: number;
  room?: number;
  col?: number;
  row?: number;
  obj?: number;
  d?: number;
  n?: number;
}

export interface Case {
  id: string;
  scene: string;
  difficulty: 'easy' | 'medium' | 'hard';
  seed: number;
  victim: number;
  killer: number;
  solution: number[];
  clues: Clue[];
}

export interface Shelf {
  version: number;
  cases: Case[];
}

/** What a case in progress looks like on disk. Cells are `row * n + col`; -1 means not placed. */
interface Progress {
  at: number[];
  marks: Record<number, Mark>;
  used: number[];
  accused: number | null;
}

// v2 (2026-12-22): the shelf was generated again with the victim's square as a given, so every
// case changed under its old name; plans and ticks from v1 belong to puzzles that are gone.
const KEY = 'taeterle:v2';
const OLD_KEYS = ['taeterle:v1'];
const ASSIST_KEY = 'taeterle:assist';

interface Saved {
  solved: string[];
  progress: Record<string, Progress>;
}

function load(): Saved {
  try {
    for (const old of OLD_KEYS) localStorage.removeItem(old);
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Saved>;
      return { solved: parsed.solved ?? [], progress: parsed.progress ?? {} };
    }
  } catch {
    // unreadable or blocked: start fresh rather than fail
  }
  return { solved: [], progress: {} };
}

const saved = $state<Saved>(load());

function keep() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ solved: saved.solved, progress: saved.progress }));
  } catch {
    // not kept, still played
  }
}

/** Everything the screen needs about the case being worked on. */
export const game = $state({
  /** null until cases.json has been read. */
  shelf: null as Shelf | null,
  caseId: null as string | null,
  /** A square per person, -1 for anyone not placed yet. */
  at: [] as number[],
  marks: {} as Record<number, Mark>,
  /** Statements you have ticked off as used. */
  used: [] as number[],
  /** The statement being looked at, whose squares light up. */
  activeClue: null as number | null,
  /** Taps cross squares off instead of placing people. */
  notes: false,
  /** The person waiting for a square. */
  picked: null as number | null,
  assist: true,
  accused: null as number | null,
  /** What the last check said, cleared by the next move. */
  said: null as 'planRight' | 'wrongPlan' | 'notEverybody' | null,
});

export const theCase = () => game.shelf?.cases.find((k) => k.id === game.caseId) ?? null;
export const theScene = () => {
  const kase = theCase();
  return kase ? sceneById(kase.scene) : null;
};

export const isSolved = (id: string) => saved.solved.includes(id);
export const solvedCount = () => saved.solved.length;
export const solvedIds = () => saved.solved;
/** A case somebody started and left: worth offering to carry on with. */
export const inProgress = (id: string) => !saved.solved.includes(id) && id in saved.progress;

export function todaysCase(): Case | null {
  return game.shelf ? (caseOfTheDay(game.shelf) as Case | null) : null;
}

function emptyProgress(kase: Case): Progress {
  const scene = sceneById(kase.scene);
  const at = new Array(scene.cast.length).fill(-1);
  // Where the body was found is a fact of the case, not something to work out.
  at[kase.victim] = kase.solution[kase.victim];
  return { at, marks: {}, used: [], accused: null };
}

/** Open a case: the one left half done if there is one, otherwise a clean plan. */
export function openCase(id: string) {
  const kase = game.shelf?.cases.find((k) => k.id === id);
  if (!kase) return;
  const progress = saved.progress[id] ?? emptyProgress(kase);
  game.caseId = id;
  game.at = progress.at.slice();
  game.marks = { ...progress.marks };
  game.used = progress.used.slice();
  game.accused = progress.accused;
  game.activeClue = null;
  game.picked = null;
  game.notes = false;
  game.said = null;
  let storedAssist: string | null = null;
  try {
    storedAssist = localStorage.getItem(ASSIST_KEY);
  } catch {
    // blocked: the difficulty decides
  }
  game.assist = assistFor(storedAssist, kase.difficulty);
}

export function closeCase() {
  save();
  game.caseId = null;
}

function save() {
  if (!game.caseId) return;
  if (saved.solved.includes(game.caseId)) return;
  saved.progress[game.caseId] = {
    at: game.at.slice(),
    marks: { ...game.marks },
    used: game.used.slice(),
    accused: game.accused,
  };
  keep();
}

export function setAssist(on: boolean) {
  game.assist = on;
  try {
    localStorage.setItem(ASSIST_KEY, on ? 'on' : 'off');
  } catch {
    // not kept, still applied
  }
}

/** Nobody can stand on the furniture, and nobody shares a row or a column. */
export function canStand(cell: number, who: number): boolean {
  const scene = theScene();
  if (!scene) return false;
  if (scene.objects.some((o: { cell: number }) => o.cell === cell)) return false;
  const n = scene.n;
  for (let p = 0; p < game.at.length; p++) {
    if (p === who || game.at[p] < 0) continue;
    if (Math.floor(game.at[p] / n) === Math.floor(cell / n)) return false;
    if (game.at[p] % n === cell % n) return false;
  }
  return true;
}

/** The squares the statement being looked at still allows, for the lighting. */
export function litCells(): Set<number> {
  const scene = theScene();
  const kase = theCase();
  if (!scene || !kase || game.activeClue === null || !game.assist) return new Set();
  const clue = kase.clues[game.activeClue];
  if (!clue) return new Set();
  const out = new Set<number>();
  const blocked = new Set(scene.objects.map((o: { cell: number }) => o.cell));
  for (let cell = 0; cell < scene.n * scene.n; cell++) {
    if (blocked.has(cell)) continue;
    // Try the statement with this person on this square and everybody else where they are. A
    // statement about somebody not placed yet can't be judged, so its squares all stay lit.
    const trial = game.at.slice();
    trial[clue.who] = cell;
    if (trial.some((c, p) => c < 0 && (p === clue.who || p === clue.other))) {
      out.add(cell);
      continue;
    }
    if (clue.kind === 'count' && trial.some((c) => c < 0)) {
      out.add(cell);
      continue;
    }
    try {
      if (holds(clue, scene, trial)) out.add(cell);
    } catch {
      out.add(cell);
    }
  }
  return out;
}

export function pick(who: number) {
  const kase = theCase();
  if (!kase || who === kase.victim) return;
  game.picked = game.picked === who ? null : who;
  game.said = null;
}

export function placeAt(cell: number) {
  const who = game.picked;
  if (who === null || !canStand(cell, who)) return;
  game.at[who] = cell;
  game.picked = null;
  game.said = null;
  save();
}

export function liftFrom(cell: number) {
  const kase = theCase();
  const who = game.at.findIndex((c) => c === cell);
  if (who < 0 || (kase && who === kase.victim)) return;
  game.at[who] = -1;
  game.picked = who;
  game.said = null;
  save();
}

/** In Notes mode a square goes blank → ✕ → · → blank. */
export function cycleMark(cell: number) {
  const current = game.marks[cell];
  if (!current) game.marks[cell] = 'out';
  else if (current === 'out') game.marks[cell] = 'maybe';
  else delete game.marks[cell];
  game.said = null;
  save();
}

export function toggleClue(index: number) {
  game.activeClue = game.activeClue === index ? null : index;
  game.said = null;
}

export function toggleUsed(index: number) {
  game.used = game.used.includes(index) ? game.used.filter((i) => i !== index) : [...game.used, index];
  save();
}

export function clearPlan() {
  const kase = theCase();
  if (!kase) return;
  const fresh = emptyProgress(kase);
  game.at = fresh.at;
  game.marks = {};
  game.used = [];
  game.accused = null;
  game.picked = null;
  game.said = null;
  save();
}

export const placedCount = () => game.at.filter((c) => c >= 0).length;
export const everybodyPlaced = () => game.at.length > 0 && game.at.every((c) => c >= 0);

/** Does the plan as it stands break any statement? Only asked once everybody is placed. */
export function planHolds(): boolean {
  const scene = theScene();
  const kase = theCase();
  if (!scene || !kase || !everybodyPlaced()) return false;
  return kase.clues.every((clue) => holds(clue, scene, game.at));
}

export function checkPlan() {
  if (!everybodyPlaced()) {
    game.said = 'notEverybody';
    return;
  }
  game.said = planHolds() ? 'planRight' : 'wrongPlan';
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
  if (who === kase.killer && planHolds() && !saved.solved.includes(kase.id)) {
    saved.solved = [...saved.solved, kase.id];
    delete saved.progress[kase.id];
    keep();
  } else {
    save();
  }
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

/** The whole answer, for the plan once the case is closed. */
export function revealSolution() {
  const kase = theCase();
  if (!kase) return;
  game.at = kase.solution.slice();
  game.picked = null;
}
