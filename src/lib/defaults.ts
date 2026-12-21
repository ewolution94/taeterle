// The order a family setting is decided in (Dashboard, plans/dashboard.md in the workspace): this
// device's own choice, then Dashboard's default (the family's, or one set for Täterle alone), then
// the built-in one. Täterle's built-in language is German — it was asked for in German and that's
// the afternoon it's played in — so an English browser alone doesn't switch it; saying "English"
// in Settings, or Dashboard saying so, does. No Svelte and no DOM here, so a test loads it as is.

export type Lang = 'de' | 'en';
export type LangChoice = Lang | 'system';

/** The language to show: this device's choice, else Dashboard's, else German. */
export const languageFor = (own: LangChoice, dashboard: unknown): Lang =>
  own !== 'system' ? own : dashboard === 'en' ? 'en' : 'de';

/** Lighting up a clue's squares: the device's switch once it was used, else on below Hard. */
export const assistFor = (stored: string | null, difficulty: string): boolean =>
  stored === 'on' ? true : stored === 'off' ? false : difficulty !== 'hard';
