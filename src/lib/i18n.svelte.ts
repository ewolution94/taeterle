// The language on screen. German unless this device says otherwise, or Dashboard does
// (src/lib/defaults.ts). The choice is kept under `ewo:lang`, the family's key, which
// public/boot.js reads before first paint so the page never flashes in the wrong language.

import { readConfig } from '../../vendor/ewo/elements/config-client.js';
import { languageFor, type Lang, type LangChoice } from './defaults';

const KEY = 'ewo:lang';

function storedChoice(): LangChoice {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored === 'de' || stored === 'en') return stored;
  } catch {
    // storage blocked: fall back to German
  }
  return 'system';
}

export const langFor = (choice: LangChoice): Lang => languageFor(choice, readConfig().lang);

const choice = storedChoice();
export const i18n = $state({ choice, lang: langFor(choice) });

export function setLanguage(next: LangChoice) {
  i18n.choice = next;
  try {
    if (next === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    // not kept, still applied
  }
  i18n.lang = langFor(next);
  document.documentElement.lang = i18n.lang;
}

export type { Lang, LangChoice };
