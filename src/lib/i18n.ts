// German and English, side by side. German is the default: the app was asked for in German and
// the afternoon it's played in is German (CLAUDE.md). The clue sentences are not here — they come
// out of the structured clue in shared/clues.mjs, so neither language can fall behind the other.

export type Lang = 'de' | 'en';

const STRINGS = {
  tagline: {
    de: 'Sieben Personen, ein Grundriss, eine allein mit dem Opfer.',
    en: 'Seven people, one floor plan, one of them alone with the victim.',
  },
  caseOfTheDay: { de: 'Fall des Tages', en: 'Case of the day' },
  archive: { de: 'Aktenschrank', en: 'Case files' },
  scenes: { de: 'Tatorte', en: 'Scenes' },
  cases: { de: 'Fälle', en: 'Cases' },
  solved: { de: 'gelöst', en: 'solved' },
  solvedAll: { de: 'Alle gelöst', en: 'All solved' },
  openCase: { de: 'Fall öffnen', en: 'Open the case' },
  resume: { de: 'Weiter', en: 'Carry on' },
  again: { de: 'Noch einmal', en: 'Again' },
  back: { de: 'Zurück', en: 'Back' },
  easy: { de: 'Leicht', en: 'Easy' },
  medium: { de: 'Mittel', en: 'Medium' },
  hard: { de: 'Schwer', en: 'Hard' },

  statements: { de: 'Aussagen', en: 'Statements' },
  suspects: { de: 'Anwesende', en: 'Who was there' },
  victim: { de: 'Opfer', en: 'the victim' },
  notes: { de: 'Notizen', en: 'Notes' },
  notesOn: { de: 'Notizen an', en: 'Notes on' },
  accuse: { de: 'Täter nennen', en: 'Name the killer' },
  clear: { de: 'Alles löschen', en: 'Clear it all' },
  clearAsk: {
    de: 'Den Grundriss leer räumen? Die Aussagen bleiben.',
    en: 'Clear the floor plan? The statements stay.',
  },
  placed: { de: '{n} von {total} gesetzt', en: '{n} of {total} placed' },
  allPlaced: { de: 'Alle gesetzt', en: 'Everybody placed' },
  pickSomeone: { de: 'Jemanden antippen, dann ein Feld.', en: 'Tap somebody, then a square.' },
  tapSquare: { de: 'Jetzt ein Feld antippen.', en: 'Now tap a square.' },
  notesHint: {
    de: 'Felder antippen: einmal ✕, zweimal ·, dreimal leer.',
    en: 'Tap squares: once for ✕, twice for ·, three times to clear.',
  },

  assist: { de: 'Mögliche Felder zeigen', en: 'Show the possible squares' },
  assistWhat: {
    de: 'Eine angetippte Aussage hellt die Felder auf, die sie noch erlaubt.',
    en: 'A statement you tap lights up the squares it still allows.',
  },

  whoWasIt: { de: 'Wer war es?', en: 'Who was it?' },
  accuseHint: {
    de: 'Allein mit dem Opfer im Raum — wer kann es gewesen sein?',
    en: 'Alone in the room with the victim — who can it have been?',
  },
  right: { de: 'Aufgeklärt.', en: 'Case closed.' },
  wrong: { de: 'Nicht die Täterin, nicht der Täter.', en: 'Not the one.' },
  wrongWhy: {
    de: 'Es war jemand anderes allein mit dem Opfer. Noch einmal nachlesen.',
    en: 'Somebody else was alone with the victim. Read the statements again.',
  },
  because: { de: '{room}: sonst war dort niemand.', en: '{room}: nobody else was in there.' },
  closed: { de: 'Fall abgeschlossen', en: 'Case closed' },
  done: { de: 'Fertig', en: 'Done' },
  nearly: { de: 'Der Name stimmt.', en: 'The name is right.' },
  nearlyWhy: {
    de: 'Aber so kann der Grundriss nicht ausgesehen haben: eine Aussage spricht dagegen. Erst den Grundriss, dann zählt es.',
    en: 'But the plan can’t have looked like that: one of the statements says otherwise. Get the plan right and it counts.',
  },
  tickClue: { de: 'Aussage {n} abhaken', en: 'Cross off statement {n}' },
  revealPlan: { de: 'Grundriss auflösen', en: 'Show the floor plan' },
  nextCase: { de: 'Nächster Fall', en: 'The next case' },
  notEverybody: { de: 'Erst alle setzen.', en: 'Place everybody first.' },
  wrongPlan: {
    de: 'So kann der Grundriss nicht stimmen: eine Aussage spricht dagegen.',
    en: 'The plan can’t be right: one of the statements says otherwise.',
  },
  checkPlan: { de: 'Grundriss prüfen', en: 'Check the plan' },
  planRight: { de: 'Der Grundriss stimmt.', en: 'The plan is right.' },

  howTo: { de: 'Spielregeln', en: 'How to play' },
  language: { de: 'Sprache', en: 'Language' },
  german: { de: 'Deutsch', en: 'German' },
  english: { de: 'Englisch', en: 'English' },
  settings: { de: 'Einstellungen', en: 'Settings' },
  privacy: { de: 'Daten', en: 'Your data' },
  privacyText: {
    de: 'Alles bleibt auf diesem Gerät: welche Fälle gelöst sind, die Sprache, der halb gelöste Grundriss. Nichts davon wird irgendwohin geschickt.',
    en: 'Everything stays on this device: which cases are solved, the language, a floor plan you left half done. None of it is sent anywhere.',
  },

  rules: {
    de: [
      'Jede Person stand in genau einer Reihe und in genau einer Spalte — keine zwei teilen sich eine.',
      'Auf Möbeln steht niemand. Man steht daneben.',
      '„Daneben“ heißt direkt daneben und im selben Raum: nie über Eck, nie durch eine Wand.',
      'Die Aussagen stimmen alle, und zusammen lassen sie genau einen Grundriss zu.',
      'Gesucht ist, wer am Ende allein mit dem Opfer im selben Raum war.',
    ],
    en: [
      'Everybody stood in exactly one row and one column — no two share either.',
      'Nobody stands on the furniture. You stand beside it.',
      '“Beside” means directly beside and in the same room: never diagonally, never through a wall.',
      'Every statement is true, and together they allow exactly one floor plan.',
      'What you’re after is whoever was left alone with the victim in one room.',
    ],
  },
} as const;

type Key = keyof typeof STRINGS;

/** One string, with {placeholders} filled in. */
export function t(lang: Lang, key: Key, vars?: Record<string, string | number>): string {
  const entry = STRINGS[key] as Record<Lang, string | readonly string[]>;
  const value = entry[lang];
  if (Array.isArray(value)) return value.join(' ');
  let text = value as string;
  for (const [name, replacement] of Object.entries(vars ?? {})) {
    text = text.replaceAll(`{${name}}`, String(replacement));
  }
  return text;
}

/** The rules, as the list they are. */
export function rules(lang: Lang): readonly string[] {
  return STRINGS.rules[lang];
}

export const difficultyName = (lang: Lang, difficulty: string): string =>
  t(lang, difficulty as Key);
