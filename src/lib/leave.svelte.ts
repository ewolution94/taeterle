// Leaving a case, the way Fundus's tools do it: when the plan has moves on it that aren't saved,
// every way out asks first (LeaveDialog.svelte) — the arrow, the browser's back, the iPhone's swipe.
//
// Home is one history entry and a case the next, so back leaves a case. The browser's back can't be
// stopped, only answered: it takes the case's entry off, the page puts it back and asks, and Leave
// then takes the same step again. Closing the tab doesn't ask, because nothing is lost: the plan is
// written on every move and is there when the case is opened again.

import { tick } from 'svelte';
import { closeCase, dropChanges, game, openCase, saveGame, unsaved } from './game.svelte';

export type Answer = 'save' | 'drop' | 'stay';
export const leave = $state({ asking: false });

let through = false;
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

/** The arrow and "Done": back to the file, asking first when something would be lost. */
export function goHome() {
  if (unsaved()) leave.asking = true;
  else history.back();
}

export function answer(choice: Answer) {
  leave.asking = false;
  if (choice === 'stay') return;
  if (choice === 'save') saveGame();
  else dropChanges();
  through = true;
  history.back();
}

export function onPopState() {
  const id = hashCase();
  if (id === game.caseId) return;
  if (game.caseId && unsaved() && !through) {
    history.pushState({ case: game.caseId }, '', `#${game.caseId}`);
    leave.asking = true;
    return;
  }
  through = false;
  leave.asking = false;
  if (id) openCase(id);
  else {
    closeCase();
    void tick().then(() => scrollTo(0, mapAt));
  }
}
