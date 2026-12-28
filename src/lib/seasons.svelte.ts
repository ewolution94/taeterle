// Which seasons this device may play, and where it is right now. The town is always open. The island is open
// when Dashboard says so, or for whoever has typed its code here. The device keeps that code and asks again at
// every start: once Dashboard has another one, the island is shut until the new one is typed (the user, 2026-12-29).
// What was solved there stays in the save either way (game.svelte.ts).

import { readConfig } from '../../vendor/ewo/elements/config-client.js';

export type Place = 'town' | 'island';

const CODE_KEY = 'taeterle:code';
/** Before 2026-12-29: "unlocked", without the code that did it. */
const OLD_KEY = 'taeterle:seasons';
const PLACE_KEY = 'taeterle:place';

function stored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function keep(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // not kept, still applied
  }
}

const said = readConfig().island;
/** The code this device got in with. */
let pass = stored(CODE_KEY);
const open = said === 'open' || (said === 'code' && !!pass);

export const seasons = $state({
  /** The ferry sails. */
  open,
  /** There's a code to ask for: the ferry lies at the pier with its sign, and the settings have a field. */
  asks: !open && said === 'code',
  place: (open && stored(PLACE_KEY) === 'island' ? 'island' : 'town') as Place,
});

export function goTo(place: Place) {
  seasons.place = place;
  keep(PLACE_KEY, place);
}

export type Answer = 'open' | 'wrong' | 'slow' | 'offline';

/** Ask the server whether this is the code. */
async function ask(code: string): Promise<Answer> {
  try {
    const response = await fetch('/api/season', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code }),
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 429) return 'slow';
    // Without any code there (or before the server has heard from Dashboard) it can't say this one is old.
    if (response.status === 403) return (await response.json()).door === 'code' ? 'wrong' : 'offline';
    if (!response.ok) return 'offline';
  } catch {
    return 'offline';
  }
  return 'open';
}

/** Somebody typed a code. A wrong one takes nothing away. */
export async function unlock(code: string): Promise<Answer> {
  const answer = await ask(code);
  if (answer !== 'open') return answer;
  pass = code;
  keep(CODE_KEY, code);
  seasons.open = true;
  seasons.asks = false;
  return answer;
}

/**
 * Is the code this device got in with still the code? True when it was in and isn't any more. Only a clear no
 * shuts it: offline, or with a server that can't say, everything stays as it is.
 */
export async function outdated(): Promise<boolean> {
  if (said !== 'code') return false;
  if (stored(OLD_KEY)) {
    keep(OLD_KEY, null);
    if (!pass) return true;
  }
  if (!pass || (await ask(pass)) !== 'wrong') return false;
  pass = null;
  keep(CODE_KEY, null);
  seasons.open = false;
  seasons.asks = true;
  return true;
}
