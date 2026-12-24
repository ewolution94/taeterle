// What this device keeps (`taeterle:v2`), read with care: solved cases live nowhere else, so one entry
// that can't be read is left out and the rest stays. No Svelte and no DOM here, so a test loads it as is.

export type Mark = 'out' | 'maybe';

/** A plan on disk. Cells are `row * n + col`; -1 means not placed. */
export interface Progress {
  at: number[];
  marks: Record<number, Mark>;
  /** The names noted on a square: who could have stood there. */
  who?: Record<number, number[]>;
  /** When it was last touched, for the order of the cases somebody left open. */
  when?: number;
  /** Begun with the victim to be placed as well (the setting). */
  hidden?: boolean;
  /** The `rev` of the case it was made on. */
  rev?: number;
}

export interface Saved {
  solved: string[];
  /** The plan as it stands, per case. */
  progress: Record<string, Progress>;
  /** The save point, per case: one each, set by hand. */
  saves: Record<string, Progress>;
}

const isObject = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const isCell = (x: unknown) => Number.isInteger(x) && (x as number) >= 0;

function plan(raw: unknown): Progress | null {
  if (!isObject(raw) || !Array.isArray(raw.at) || !raw.at.length) return null;
  const marks = Object.entries(isObject(raw.marks) ? raw.marks : {}).filter(([, mark]) => mark === 'out' || mark === 'maybe');
  const who = Object.entries(isObject(raw.who) ? raw.who : {})
    .filter(([, names]) => Array.isArray(names))
    .map(([cell, names]) => [cell, (names as unknown[]).filter(isCell)]);
  return {
    at: raw.at.map((cell) => (isCell(cell) ? cell : -1)),
    marks: Object.fromEntries(marks) as Record<number, Mark>,
    who: Object.fromEntries(who),
    hidden: raw.hidden === true,
    ...(typeof raw.when === 'number' && { when: raw.when }),
    ...(typeof raw.rev === 'number' && { rev: raw.rev }),
  };
}

const plans = (raw: unknown) =>
  Object.fromEntries(Object.entries(isObject(raw) ? raw : {}).flatMap(([id, value]) => {
    const sound = plan(value);
    return sound ? [[id, sound]] : [];
  }));

/** The text from the device as something the app can trust; null when there's nothing in it. */
export function readSaved(text: string | null): Saved | null {
  if (!text) return null;
  try {
    const raw: unknown = JSON.parse(text);
    if (!isObject(raw)) return null;
    const solved = Array.isArray(raw.solved) ? raw.solved.filter((id): id is string => typeof id === 'string') : [];
    return { solved: [...new Set(solved)], progress: plans(raw.progress), saves: plans(raw.saves) };
  } catch {
    return null;
  }
}

/** A plan made to fit its case: everybody on a square there is, and the body where it was found. */
export function fitted(plan: Progress, people: number, squares: number, victim: number, found: number): Progress {
  const at = Array.from({ length: people }, (_, i) => ((plan.at[i] ?? -1) < squares ? (plan.at[i] ?? -1) : -1));
  if (!plan.hidden) at[victim] = found;
  return { ...plan, at };
}
