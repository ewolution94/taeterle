// The shelf: which cases there are, and which one today's is.
//
// Cases are generated once by `npm run cases` and shipped as `public/cases.json`, so a phone
// never has to run the generator — opening a case is reading a few numbers. `tools/verify-cases.mjs`
// re-solves every one of them in CI, so nothing unsolvable can reach the shelf.

/** Days since 1 January 2026, local time: the number the case of the day is picked by. */
export function dayNumber(date = new Date()) {
  // Counted on the calendar, not in milliseconds: the night the clocks go forward is 23 hours
  // long, and dividing by a 24-hour day gave that Sunday and the Monday after it the same number.
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((day - Date.UTC(2026, 0, 1)) / 86400000);
}

/** The date as the shelf writes it, in the device's own day, never UTC. */
export function dayKey(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * How hard the case of the day is, by weekday (0 = Sunday, as `getDay()` counts): easy at the
 * start of the week, harder towards its end, the way newspaper puzzles go. Sunday is a calm one.
 */
export const WEEK = ['medium', 'easy', 'easy', 'medium', 'medium', 'hard', 'hard'];

/** 1 January 2026, day 0, was a Thursday. */
const FIRST_WEEKDAY = 4;
const weekdayOf = (day) => (((FIRST_WEEKDAY + day) % 7) + 7) % 7;

/**
 * Today's case: the same one for everybody, a different one every day, easy on Mondays and hardest
 * on Fridays and Saturdays. The floor plan moves on every day (scene = day mod the number of
 * scenes, so it drifts against the week and every plan meets every weekday), and each plan works
 * through its cases of that difficulty one by one, starting again when they run out.
 */
export function caseOfTheDay(shelf, date = new Date()) {
  const daily = shelf.cases.filter((k) => k.daily !== false);
  if (daily.length === 0) return null;
  const scenes = [...new Set(daily.map((k) => k.scene))];
  const day = dayNumber(date);
  const level = WEEK[weekdayOf(day)];
  const mod = (a, n) => ((a % n) + n) % n;

  for (let shift = 0; shift < scenes.length; shift++) {
    const s = mod(day + shift, scenes.length);
    const list = daily.filter((k) => k.scene === scenes[s] && k.difficulty === level);
    if (list.length === 0) continue;
    // How many earlier days fell on this plan at this difficulty. The plan and the weekday repeat
    // together every lcm(scenes, 7) days, so count whole cycles, then the days of this one.
    const cycle = (scenes.length * 7) / gcd(scenes.length, 7);
    const start = day - mod(day, cycle);
    let perCycle = 0;
    let before = 0;
    for (let d = start; d < start + cycle; d++) {
      if (mod(d + shift, scenes.length) === s && WEEK[weekdayOf(d)] === level) {
        perCycle++;
        if (d < day) before++;
      }
    }
    const seen = Math.floor(start / cycle) * perCycle + before;
    return list[mod(seen, list.length)];
  }
  return daily[mod(day, daily.length)];
}

/**
 * The case to play after this one: today's while it's unsolved, else the next unsolved one in the same
 * building (from here on, then the ones skipped), else the first unsolved in the buildings after it,
 * those of the same size first.
 * @param {{cases: any[]}} shelf
 * @param {any} kase
 * @param {string[]} solved ids
 * @param {any} [today]
 * @returns {any} the case, or null when everything is solved
 */
export function nextAfter(shelf, kase, solved, today = null) {
  const open = (k) => k.id !== kase.id && !solved.includes(k.id);
  if (today && open(today)) return today;
  const all = [...new Set(shelf.cases.map((k) => k.scene))];
  const from = all.indexOf(kase.scene);
  // Large cases lead to large ones and the others to the others, for as long as there are any.
  const large = (scene) => shelf.cases.some((k) => k.scene === scene && k.daily === false);
  const other = (scene) => Number(large(scene) !== large(kase.scene));
  const scenes = all.slice(from).concat(all.slice(0, from)).sort((a, b) => other(a) - other(b));
  for (let i = 0; i < scenes.length; i++) {
    const list = shelf.cases.filter((k) => k.scene === scenes[i]).sort(byDifficulty);
    const at = i === 0 ? list.findIndex((k) => k.id === kase.id) : 0;
    const found = list.slice(at).concat(list.slice(0, at)).find(open);
    if (found) return found;
  }
  return null;
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

/** The cases of a scene, hardest last. */
export const ORDER = ['easy', 'medium', 'hard'];
export const byDifficulty = (a, b) => ORDER.indexOf(a.difficulty) - ORDER.indexOf(b.difficulty);
