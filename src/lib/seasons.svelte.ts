// Which seasons this device may play, and where it is right now. The town is always open. The island is open
// when Dashboard says so, or once somebody has typed its code here; whoever has unlocked it keeps it.

import { readConfig } from '../../vendor/ewo/elements/config-client.js';

export type Place = 'town' | 'island';

const UNLOCKED_KEY = 'taeterle:seasons';
const PLACE_KEY = 'taeterle:place';

function stored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function keep(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // not kept, still applied
  }
}

const said = readConfig().island;
const mine = (stored(UNLOCKED_KEY) ?? '').split(',').includes('island');
const open = said === 'open' || mine;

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
export async function unlock(code: string): Promise<Answer> {
  try {
    const response = await fetch('/api/season', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code }),
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 429) return 'slow';
    if (response.status === 403) return 'wrong';
    if (!response.ok) return 'offline';
  } catch {
    return 'offline';
  }
  keep(UNLOCKED_KEY, 'island');
  seasons.open = true;
  seasons.asks = false;
  return 'open';
}
