// Between the map and a case. Leaving asks nothing: the plan is written on every move, so a case is
// always there as it was left (src/lib/game.svelte.ts).
//
// Home is one history entry and a case the next, so the browser's back and the iPhone's swipe leave a case.

import { tick } from 'svelte';
import { closeCase, game, openCase } from './game.svelte';

/** Where the map was scrolled to when a case was opened, to come back to the same street. */
let mapAt = 0;

const hashCase = () => {
  const id = decodeURIComponent(location.hash.slice(1));
  return id && game.shelf?.cases.some((k) => k.id === id) ? id : null;
};

/** Open a case from the home page. */
export function enter(id: string) {
  if (!game.caseId) mapAt = scrollY;
  history.pushState({ case: id }, '', `#${id}`);
  openCase(id);
  scrollTo(0, 0);
}

/** The address the page was opened with: a case from a link gets the home page underneath it. */
export function arrive() {
  const id = hashCase();
  if (!id) return;
  history.replaceState(null, '', location.pathname + location.search);
  enter(id);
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

export function onPopState() {
  const id = hashCase();
  if (id === game.caseId) return;
  if (id) openCase(id);
  else {
    closeCase();
    void tick().then(() => scrollTo(0, mapAt));
  }
}
