// German and English, side by side. German is the default: the app was asked for in German and
// the afternoon it's played in is German (CLAUDE.md). The clue sentences are not here — they come
// out of the structured clue in shared/clues.mjs, so neither language can fall behind the other.

export type Lang = 'de' | 'en';

const STRINGS = {
  tagline: {
    de: 'Ein Grundriss, viele Aussagen, eine Person allein mit dem Opfer.',
    en: 'One floor plan, many statements, one person alone with the victim.',
  },
  caseOfTheDay: { de: 'Fall des Tages', en: 'Case of the day' },
  map: { de: 'Lageplan mit zehn Tatorten', en: 'Site plan with ten crime scenes' },
  bay: { de: 'Kranichbucht', en: 'Crane Bay' },
  solvedOf: { de: '{n} von {total} Fällen gelöst', en: '{n} of {total} cases solved' },
  large: { de: 'großer Fall, 9 × 9', en: 'large case, 9 × 9' },
  largeShort: { de: '9×9 · groß', en: '9×9 · large' },
  largeWhat: { de: 'Große Fälle: 9 × 9 mit neun Personen', en: 'Large cases: 9 × 9 with nine people' },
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
  notes: { de: 'Stift', en: 'Pencil' },
  undo: { de: 'Rückgängig', en: 'Undo' },
  save: { de: 'Speichern', en: 'Save' },
  saved: { de: 'Gespeichert. „Zurücksetzen“ bringt dich hierher zurück.', en: 'Saved. “Reset” brings you back to here.' },
  notSaved: { de: 'Dieses Gerät speichert gerade nichts', en: 'This device isn’t keeping anything' },
  restore: { de: 'Zurück zum Spielstand', en: 'Back to the saved game' },
  thisCase: { de: 'Dieser Fall', en: 'This case' },
  nothingSaid: { de: 'keine Aussage', en: 'nothing said' },
  foundIn: { de: '{where} gefunden', en: 'found {where}' },
  leaveTitle: { de: 'Fall verlassen?', en: 'Leave the case?' },
  leaveBody: {
    de: '{n} von {total} sind gesetzt. Gespeichert geht es später genau hier weiter; ohne Speichern gehen die letzten Züge verloren.',
    en: '{n} of {total} are placed. Save, and you carry on from right here later; without saving, the latest moves are lost.',
  },
  leaveSave: { de: 'Speichern und verlassen', en: 'Save and leave' },
  leaveDrop: { de: 'Nicht speichern', en: 'Don’t save' },
  accuse: { de: 'Täter nennen', en: 'Name the killer' },
  reset: { de: 'Zurücksetzen', en: 'Reset' },
  resetTitle: { de: 'Fall zurücksetzen?', en: 'Reset the case?' },
  clear: { de: 'Ganz von vorn', en: 'Start over' },
  clearBody: {
    de: 'Alle kommen vom Plan, und deine Notizen mit dem Stift gehen weg. „Rückgängig“ holt sie zurück, solange der Fall offen ist.',
    en: 'Everybody comes off the plan, and your pencil notes go. “Undo” brings them back while the case is open.',
  },
  resetBody: {
    de: 'Zurück zu dem Stand, den du gespeichert hast, oder mit leerem Plan ganz von vorn. „Rückgängig“ holt alles zurück, solange der Fall offen ist.',
    en: 'Go back to the game you saved, or start over with an empty plan. “Undo” brings everything back while the case is open.',
  },
  pickSomeone: { de: 'Jemanden antippen, dann ein Feld.', en: 'Tap somebody, then a square.' },
  tapSquare: { de: 'Wo stand {name}?', en: 'Where was {name}?' },
  legendOut: { de: 'hier niemand', en: 'nobody here' },
  legendMaybe: { de: 'vielleicht hier', en: 'maybe here' },
  pencilTitle: { de: 'So geht der Stift', en: 'How the pencil works' },
  pencilWhat: {
    de: 'Der Stift ist für deine eigenen Notizen auf dem Plan. Er setzt niemanden, und was du notierst, wird nicht geprüft.',
    en: 'The pencil is for your own notes on the plan. It places nobody, and nothing you note is checked.',
  },
  pencilOnce: { de: 'Feld einmal antippen', en: 'Tap a square once' },
  pencilOut: { de: 'Hier stand niemand.', en: 'Nobody stood here.' },
  pencilTwice: { de: 'Noch einmal', en: 'Once more' },
  pencilMaybe: { de: 'Vielleicht stand hier jemand.', en: 'Somebody may have stood here.' },
  pencilThrice: { de: 'Und noch einmal', en: 'And once more' },
  pencilClear: { de: 'Das Feld ist wieder leer.', en: 'The square is empty again.' },
  pencilExample: {
    de: 'Zum Beispiel: {name} steht sicher in Reihe 3. Dann war dort sonst niemand, und du streichst die anderen Felder der Reihe.',
    en: 'For example: you’re sure {name} is in row 3. Then nobody else was, and you cross off the other squares in that row.',
  },
  pencilBack: {
    de: 'Zum Setzen tippst du eine Person an, oder noch einmal den Stift.',
    en: 'To place people again, tap a person, or the pencil once more.',
  },
  pencilGo: { de: 'Verstanden', en: 'Got it' },

  assist: { de: 'Mögliche Felder hervorheben', en: 'Highlight the possible squares' },
  assistWhat: {
    de: 'Wenn eine Person angetippt ist, werden die Felder hervorgehoben, die alle Aussagen noch erlauben. Steht jemand so, dass eine Aussage nicht stimmen kann, wird sie rot.',
    en: 'When a person is selected, the squares every statement still allows are highlighted. If somebody stands where a statement can’t be true, it turns red.',
  },

  whoWasIt: { de: 'Wer war es?', en: 'Who was it?' },
  accuseHint: {
    de: 'Allein mit dem Opfer im Raum — wer kann es gewesen sein?',
    en: 'Alone in the room with the victim — who can it have been?',
  },
  right: { de: 'Aufgeklärt', en: 'Case closed' },
  wrong: { de: 'Nicht die Täterin, nicht der Täter.', en: 'Not the one.' },
  wrongWhy: {
    de: 'Es war jemand anderes allein mit dem Opfer. Noch einmal nachlesen.',
    en: 'Somebody else was alone with the victim. Read the statements again.',
  },
  closed: { de: 'Fall abgeschlossen', en: 'Case closed' },
  seePlan: { de: 'Grundriss ansehen', en: 'See the plan' },
  done: { de: 'Fertig', en: 'Done' },
  extra: { de: 'Extrablatt', en: 'Extra' },
  extraHead: { de: '{name} war es!', en: 'It was {name}!' },
  extraStory: {
    de: '{victim} wurde {where} gefunden. Außer {killer} war niemand sonst dort.',
    en: '{victim} was found {where}. Nobody but {killer} was there.',
  },
  extraGlad: { de: 'Nicht mehr verdächtig', en: 'No longer suspects' },
  extraHere: { de: '{n} von {total} in diesem Haus', en: '{n} of {total} in this building' },
  extraAll: { de: 'Alle {n} Fälle in diesem Haus gelöst', en: 'All {n} cases in this building solved' },
  extraNext: { de: 'Nächster Fall', en: 'Next case' },
  extraToday: { de: 'Zum Fall des Tages', en: 'Today’s case' },
  extraMap: { de: 'Zum Lageplan', en: 'To the map' },
  nearly: { de: 'Der Name stimmt.', en: 'The name is right.' },
  nearlyWhy: {
    de: 'Aber so kann der Grundriss nicht ausgesehen haben: eine Aussage spricht dagegen. Erst den Grundriss, dann zählt es.',
    en: 'But the plan can’t have looked like that: one of the statements says otherwise. Get the plan right and it counts.',
  },
  brokenOne: { de: 'Eine Aussage passt nicht. Sie ist rot.', en: 'One statement doesn’t fit. It’s in red.' },
  brokenMany: { de: '{n} Aussagen passen nicht. Sie sind rot.', en: '{n} statements don’t fit. They’re in red.' },
  soFar: { de: 'Bis hierher widerspricht nichts den Aussagen.', en: 'So far, nothing contradicts the statements.' },
  checkPlan: { de: 'Grundriss prüfen', en: 'Check the plan' },
  planRight: { de: 'Alle Aussagen passen. Der Grundriss stimmt.', en: 'Every statement fits. The plan is right.' },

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
      '„Daneben“ heißt auf dem Feld direkt links, rechts, darüber oder darunter, und im selben Raum. Schräg daneben zählt nicht, durch eine Wand auch nicht.',
      'Die Aussagen stimmen alle, und zusammen lassen sie genau einen Grundriss zu.',
      'Gesucht ist, wer am Ende allein mit dem Opfer im selben Raum war.',
    ],
    en: [
      'Everybody stood in exactly one row and one column — no two share either.',
      'Nobody stands on the furniture. You stand beside it.',
      '“Beside” means on the square directly to the left, right, above or below, and in the same room. Diagonally doesn’t count, and neither does through a wall.',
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
