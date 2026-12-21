// The shelf: which cases there are, and which one today's is.
//
// Cases are generated once by `npm run cases` and shipped as `public/cases.json`, so a phone
// never has to run the generator — opening a case is reading a few numbers. `tools/verify-cases.mjs`
// re-solves every one of them in CI, so nothing unsolvable can reach the shelf.

/** Days since 1 January 2026, local time: the number the case of the day is picked by. */
export function dayNumber(date = new Date()) {
  const midnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor((midnight - new Date(2026, 0, 1)) / 86400000);
}

/** The date as the shelf writes it, in the device's own day, never UTC. */
export function dayKey(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Today's case: the same one for everybody, and a different one every day until the shelf runs
 * out and begins again. Stepping through the day's cases by hand gives yesterday's and before.
 */
export function caseOfTheDay(shelf, date = new Date()) {
  const daily = shelf.cases.filter((k) => k.daily !== false);
  if (daily.length === 0) return null;
  return daily[((dayNumber(date) % daily.length) + daily.length) % daily.length];
}

/** The cases of a scene, hardest last. */
export const ORDER = ['easy', 'medium', 'hard'];
export const byDifficulty = (a, b) => ORDER.indexOf(a.difficulty) - ORDER.indexOf(b.difficulty);
