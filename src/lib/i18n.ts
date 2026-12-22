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
  map: { de: 'Lageplan mit acht Tatorten', en: 'Site plan with eight crime scenes' },
  bay: { de: 'Kranichbucht', en: 'Kranich Bay' },
  solvedOf: { de: '{n} von {total} Fällen gelöst', en: '{n} of {total} cases solved' },
  countOf: { de: '{n} von {total}', en: '{n} of {total}' },
  allSolved: { de: 'alle gelöst', en: 'all solved' },
  solved: { de: 'gelöst', en: 'solved' },
  today: { de: 'Fall des Tages', en: 'case of the day' },
  todaySolved: { de: 'Fall des Tages · gelöst', en: 'Case of the day · solved' },
  tomorrow: { de: 'Morgen kommt ein neuer', en: 'A new one tomorrow' },
  leftOpen: { de: 'Offener Fall · {n} von {total} gesetzt', en: 'Left open · {n} of {total} placed' },
  placed: { de: '{n} von {total} gesetzt', en: '{n} of {total} placed' },
  nextUp: { de: 'Weiter mit {name}', en: 'Next up: {name}' },
  carryOn: { de: 'Weiter an {name}', en: 'Carry on with {name}' },
  carryOnShort: { de: 'offen', en: 'left open' },
  whoWith: { de: 'Wer war allein mit {name}?', en: 'Who was alone with {name}?' },
  dailyHere: { de: 'Fall des Tages öffnen', en: 'Open the case of the day' },
  again: { de: 'Noch einmal', en: 'Again' },
  back: { de: 'Zurück', en: 'Back' },
  easy: { de: 'Leicht', en: 'Easy' },
  medium: { de: 'Mittel', en: 'Medium' },
  hard: { de: 'Schwer', en: 'Hard' },

  statements: { de: 'Aussagen', en: 'Statements' },
  suspects: { de: 'Anwesende', en: 'Who was there' },
  victim: { de: 'Opfer', en: 'the victim' },
  notes: { de: 'Notizen', en: 'Notes' },
  undo: { de: 'Rückgängig', en: 'Undo' },
  save: { de: 'Speichern', en: 'Save' },
  saved: { de: 'Spielstand gespeichert', en: 'Game saved' },
  notSaved: { de: 'Dieses Gerät speichert gerade nichts', en: 'This device isn’t keeping anything' },
  restore: { de: 'Zurück zum Spielstand', en: 'Back to the saved game' },
  saveWhat: {
    de: 'Das Lesezeichen oben speichert den Spielstand. Wer danach etwas ausprobiert, kommt hier dorthin zurück.',
    en: 'The bookmark at the top saves your game. Try something out after that, and this brings you back to it.',
  },
  caseMenu: { de: 'Dieser Fall', en: 'This case' },
  nothingSaid: { de: 'keine Aussage', en: 'nothing said' },
  foundIn: { de: '{where} gefunden', en: 'found {where}' },
  leaveTitle: { de: 'Fall verlassen?', en: 'Leave the case?' },
  leaveBody: {
    de: '{n} von {total} sind gesetzt. Gespeichert geht es später genau hier weiter; ohne Speichern gehen die letzten Züge verloren.',
    en: '{n} of {total} are placed. Save, and you carry on from right here later; without saving, the latest moves are lost.',
  },
  leaveSave: { de: 'Speichern und verlassen', en: 'Save and leave' },
  leaveStay: { de: 'Weiterspielen', en: 'Keep playing' },
  leaveDrop: { de: 'Nicht speichern', en: 'Don’t save' },
  accuse: { de: 'Täter nennen', en: 'Name the killer' },
  clear: { de: 'Von vorn beginnen', en: 'Start over' },
  pickSomeone: { de: 'Jemanden antippen, dann ein Feld.', en: 'Tap somebody, then a square.' },
  tapSquare: { de: 'Wo stand {name}?', en: 'Where was {name}?' },
  notesHint: {
    de: 'Felder antippen: einmal ✕, zweimal ·, dreimal leer.',
    en: 'Tap squares: once for ✕, twice for ·, three times to clear.',
  },

  assist: { de: 'Mögliche Felder zeigen', en: 'Show the possible squares' },
  assistWhat: {
    de: 'Wer angetippt ist: Felder, die alle Aussagen noch erlauben, werden hell. Eine Aussage, die nicht mehr passt, wird rot.',
    en: 'For whoever you tap, the squares every statement still allows light up. A statement the plan breaks turns red.',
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
  seePlan: { de: 'Grundriss ansehen', en: 'See the plan' },
  done: { de: 'Fertig', en: 'Done' },
  nearly: { de: 'Der Name stimmt.', en: 'The name is right.' },
  nearlyWhy: {
    de: 'Aber so kann der Grundriss nicht ausgesehen haben: eine Aussage spricht dagegen. Erst den Grundriss, dann zählt es.',
    en: 'But the plan can’t have looked like that: one of the statements says otherwise. Get the plan right and it counts.',
  },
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
    de: 'Alles bleibt auf diesem Gerät: welche Fälle gelöst sind, die Sprache, die offenen Grundrisse und deine Spielstände. Nichts davon wird irgendwohin geschickt.',
    en: 'Everything stays on this device: which cases are solved, the language, the floor plans you left open and your saved games. None of it is sent anywhere.',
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
