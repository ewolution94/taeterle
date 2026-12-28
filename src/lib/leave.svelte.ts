// Between the map and a case. Leaving asks nothing: the plan is written on every move, so a case is
// always there as it was left (src/lib/game.svelte.ts).
//
// Home is one history entry and a case the next, so the browser's back and the iPhone's swipe leave a case.

import { tick } from 'svelte';
import { closeCase, game, inProgress, isSolved, openCase, unlocked } from './game.svelte';

/** Where the map was scrolled to when a case was opened, to come back to the same street. */
let mapAt = 0;

/**
 * The building whose sheet has to be open on the map. iOS shows a picture of the page under its swipe back, as it
 * was at the tap that left it, whatever the page did after that tap (filmed in the Simulator, 2026-12-28). For a
 * case opened from a sheet that's the sheet, and with only the map behind it, it couldn't be tapped and then
 * vanished. So after a swipe the sheet really is open; the arrow and the browser's own button go to the map.
 */
export const returned = $state<{ at: string | null }>({ at: null });

/** The case in the address, if there is one and it's open to play. */
const hashCase = () => {
  const kase = game.shelf?.cases.find((k) => `#${k.id}` === location.hash);
  return kase && (unlocked(kase) || isSolved(kase.id) || inProgress(kase.id)) ? kase.id : null;
};

/** Open a case from the home page, or from the sheet of its building there. */
export function enter(id: string, sheet: string | null = null) {
  if (!game.caseId) mapAt = scrollY;
  // On the map's own entry, so it's still known after a reload inside the case.
  history.replaceState({ sheet }, '');
  history.pushState({ case: id }, '', `#${id}`);
  openCase(id);
  scrollTo(0, 0);
}

/** The address the page was opened with: a case from a link gets the home page underneath it, and one
 * that isn't open yet stays shut. */
export function arrive() {
  const id = hashCase();
  // Reloaded inside a case: the map is underneath already.
  if (id && history.state?.case === id) return openCase(id);
  history.replaceState(null, '', location.pathname + location.search);
  if (id) enter(id);
}

/** From a solved case straight into another: it takes the case's place, so back is still the map. */
export function swap(id: string) {
  history.replaceState({ case: id }, '', `#${id}`);
  openCase(id);
  scrollTo(0, 0);
}

/** The arrow and "Done": back to the map. */
export function goHome() {
  history.back();
}

export function onPopState(event: PopStateEvent) {
  const id = hashCase();
  if (id === game.caseId) return;
  if (id) openCase(id);
  else {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    closeCase();
    const sheet: string | null = event.hasUAVisualTransition ? (event.state?.sheet ?? null) : null;
    void tick().then(() => {
      scrollTo(0, mapAt);
      // After the scrolling: an open sheet holds the page where it is.
      returned.at = sheet;
    });
  }
}
