// The shelf: which cases there are, which are open, and which comes next.
//
// Cases are generated once by `npm run cases` and shipped as `public/cases.json`, so a phone
// never has to run the generator — opening a case is reading a few numbers. `tools/verify-cases.mjs`
// re-solves every one of them in CI, so nothing unsolvable can reach the shelf.

import { isLarge, sceneById, seasonOf } from './scenes.mjs';

/**
 * The case to play after this one: the next unsolved one in the same
 * building (from here on, then the ones skipped), else the first unsolved in the buildings after it,
 * those of the same size first.
 * @param {{cases: any[]}} shelf
 * @param {any} kase
 * @param {string[]} solved ids
 * @returns {any} the case, or null when everything is solved
 */
export function nextAfter(shelf, kase, solved) {
  const open = (k) => k.id !== kase.id && !solved.includes(k.id);
  // A season is finished where it began: no case leads across the water.
  const season = seasonOf(sceneById(kase.scene));
  const all = [...new Set(shelf.cases.map((k) => k.scene))].filter((scene) => seasonOf(sceneById(scene)) === season);
  const from = all.indexOf(kase.scene);
  // Large cases lead to large ones and the others to the others, for as long as there are any.
  const large = (scene) => isLarge(sceneById(scene));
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

/**
 * May this case be opened? In every building each difficulty is played in order: solving a case opens
 * the one after it.
 * @param {{cases: any[]}} shelf
 * @param {any} kase
 * @param {string[]} solved ids
 */
export function isUnlocked(shelf, kase, solved) {
  const row = shelf.cases.filter((k) => k.scene === kase.scene && k.difficulty === kase.difficulty);
  const before = row[row.findIndex((k) => k.id === kase.id) - 1];
  return !before || solved.includes(before.id);
}

/** The cases of a scene, hardest last. */
export const ORDER = ['easy', 'medium', 'hard'];
export const byDifficulty = (a, b) => ORDER.indexOf(a.difficulty) - ORDER.indexOf(b.difficulty);
