// German and English, side by side. German is the default: the app was asked for in German and
// the afternoon it's played in is German (CLAUDE.md). The clue sentences are not here — they come
// out of the structured clue in shared/clues.mjs, so neither language can fall behind the other.

export type Lang = 'de' | 'en';

const STRINGS = {
  tagline: {
    de: 'Ein Grundriss, viele Aussagen, eine Person allein mit dem Opfer.',
    en: 'One floor plan, many statements, one person alone with the victim.',
  },
  map: { de: 'Lageplan mit zehn Tatorten', en: 'Site plan with ten crime scenes' },
  bay: { de: 'Kranichbucht', en: 'Crane Bay' },
  solvedOf: { de: '{n} von {total} Fällen gelöst', en: '{n} of {total} cases solved' },
  large: { de: 'großer Fall, 9 × 9', en: 'large case, 9 × 9' },
  largeShort: { de: '9×9 · groß', en: '9×9 · large' },
  largeWhat: { de: 'Große Fälle: 9 × 9 mit neun Personen', en: 'Large cases: 9 × 9 with nine people' },
  oneByOne: { de: 'Ein gelöster Fall öffnet den nächsten.', en: 'Solving a case opens the next one.' },
  locked: { de: 'noch zu', en: 'locked' },
  countOf: { de: '{n} von {total}', en: '{n} of {total}' },
  allSolved: { de: 'alle gelöst', en: 'all solved' },
  solved: { de: 'gelöst', en: 'solved' },
  firstCase: { de: 'Erster Fall', en: 'First case' },
  goOnHere: { de: 'hier geht es weiter', en: 'your next case is here' },
  leftOpen: { de: 'Offener Fall · {n} von {total} gesetzt', en: 'Left open · {n} of {total} placed' },
  nextUp: { de: 'Weiter mit {name}', en: 'Next up: {name}' },
  carryOn: { de: 'Weiter an {name}', en: 'Carry on with {name}' },
  carryOnShort: { de: 'offen', en: 'left open' },
  whoWith: { de: 'Wer war allein mit {name}?', en: 'Who was alone with {name}?' },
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
  pickSomeone: { de: 'Person antippen, dann ein Feld.', en: 'Tap a person, then a square.' },
  tapSquare: { de: 'Wo stand {name}?', en: 'Where was {name}?' },
  pencilHint: { de: 'Tippen oder ziehen: ✕', en: 'Tap or drag: ✕' },
  pencilFor: { de: 'Wo könnte {name} stehen?', en: 'Where could {name} be?' },
  pencilTitle: { de: 'So gehen Notizen', en: 'How notes work' },
  pencilWhat: {
    de: 'Notizen sind nur für dich. Sie setzen niemanden und werden nicht geprüft.',
    en: 'Notes are only for you. They place nobody, and nothing you note is checked.',
  },
  pencilOnce: { de: 'Leeres Feld antippen', en: 'Tap an empty square' },
  pencilOut: { de: 'Wähle, wer hier stehen könnte. Die ersten Buchstaben stehen dann auf dem Feld.', en: 'Choose who could be here. Their first letters go on the square.' },
  pencilTwice: { de: '„Niemand“', en: '“Nobody”' },
  pencilMaybe: { de: 'Hier stand sicher niemand.', en: 'Nobody can have stood here.' },
  pencilExample: {
    de: 'Zum Beispiel: {name} steht sicher in Zeile 3. Dann war dort sonst niemand, und du streichst die anderen Felder der Zeile.',
    en: 'For example: you’re sure {name} is in row 3. Then nobody else was, and you cross off the other squares in that row.',
  },
  pencilBack: {
    de: 'Schneller für viele Felder ist der Stift neben den Karten. Solange er an ist, ist der Rand blau: Tipp ein Feld an oder zieh über eine ganze Zeile oder Spalte, und sie wird gestrichen. Fängst du auf einem ✕ an, radierst du. Tippst du vorher eine Person an, wird stattdessen sie notiert. Noch einmal auf den Stift, und du setzt wieder.',
    en: 'For many squares, the pencil beside the cards is quicker. While it’s on, the rim is blue: tap a square, or drag along a whole row or column, to cross it off. Start on a ✕ and you rub out. Tap a person first and they’re noted instead. Tap the pencil again to go back to placing.',
  },
  pencilGo: { de: 'Verstanden', en: 'Got it' },

  aid: { de: 'Hilfe', en: 'Help' },
  aidFull: { de: 'Viel', en: 'Full' },
  aidRules: { de: 'Nur Regeln', en: 'Rules only' },
  aidNone: { de: 'Keine', en: 'None' },
  aidFullWhat: {
    de: 'Wenn eine Person angetippt ist, werden die Felder hervorgehoben, die alle Aussagen noch erlauben. Aussagen, die passen, bekommen einen Haken, andere werden rot.',
    en: 'When a person is selected, the squares every statement still allows are highlighted. Statements that fit get a tick, others turn red.',
  },
  aidRulesWhat: {
    de: 'Du kannst nur Felder wählen, in deren Zeile und Spalte noch niemand steht. Aussagen, die passen, bekommen einen Haken.',
    en: 'You can only choose squares with nobody else in their row or column. Statements that fit get a tick.',
  },
  aidNoneWhat: {
    de: 'Wie auf Papier: Du kannst jeden überall hinstellen, auch falsch. „Grundriss prüfen“ sagt dir, was nicht passt.',
    en: 'As on paper: you can put anybody anywhere, wrong squares too. “Check the plan” tells you what doesn’t fit.',
  },
  placeVictim: { de: 'Opfer selbst platzieren', en: 'Place the victim yourself' },
  placeVictimWhat: {
    de: 'Das Opfer liegt nicht schon auf dem Plan. Du weißt nur: Es war allein mit dem Täter. Gilt für jeden Fall, den du neu anfängst.',
    en: 'The victim isn’t on the plan yet. All you know is that they were alone with the killer. For every case you start from now on.',
  },
  clash: { de: 'In einer Zeile oder Spalte stehen zwei.', en: 'Two people share a row or a column.' },
  noteAsk: { de: 'Wer könnte hier stehen?', en: 'Who could be here?' },
  noteNobody: { de: 'niemand', en: 'nobody' },
  nameWho: { de: 'Wer war allein mit {name}? Antippen.', en: 'Who was alone with {name}? Tap them.' },
  nameStop: { de: 'Doch noch nicht', en: 'Not yet' },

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
  extraMap: { de: 'Zum Lageplan', en: 'To the map' },
  nearly: { de: 'Der Name stimmt.', en: 'The name is right.' },
  nearlyWhy: {
    de: 'Aber so kann der Grundriss nicht ausgesehen haben. Erst den Grundriss, dann zählt es.',
    en: 'But the plan can’t have looked like that. Get the plan right and it counts.',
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
      'Jede Person stand in genau einer Zeile und in genau einer Spalte — keine zwei teilen sich eine.',
      'Auf Möbeln steht niemand, man steht daneben. Nur auf diesen kann jemand sein, muss aber nicht: Stuhl, Sessel, Feldbett, Teppich, Handtuch, Taurolle. Ein Bett ist zwei Felder lang.',
      '„Daneben“ heißt auf dem Feld direkt links, rechts, darüber oder darunter, und im selben Raum. Schräg daneben zählt nicht, durch eine Wand auch nicht.',
      'Die Aussagen stimmen alle, und zusammen lassen sie genau einen Grundriss zu.',
      'Gesucht ist, wer am Ende allein mit dem Opfer im selben Raum war.',
    ],
    en: [
      'Everybody stood in exactly one row and one column — no two share either.',
      'Nobody stands on the furniture, you stand beside it. Only on these can somebody be, but nobody has to: chair, armchair, camp bed, rug, towel, coil of rope. A bed is two squares long.',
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
