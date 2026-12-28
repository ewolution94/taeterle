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
  islandMap: { de: 'Karte der Insel Santa Limonia', en: 'Map of the island of Santa Limonia' },
  islandLine: { de: 'Santa Limonia. Sonne, Sand und ein Verdacht.', en: 'Santa Limonia. Sun, sand and a suspicion.' },
  toIsland: { de: 'Zur Insel', en: 'To the island' },
  toTown: { de: 'Zurück in die Stadt', en: 'Back to town' },
  soon: { de: 'Bald', en: 'Soon' },
  sail: { de: 'Mit der Fähre zur Insel Santa Limonia', en: 'Take the ferry to the island of Santa Limonia' },
  sailBack: { de: 'Mit der Fähre zurück in die Stadt', en: 'Take the ferry back to town' },
  sailSoon: { de: 'Die Fähre zur Insel. Sie fährt bald.', en: 'The ferry to the island. It sails soon.' },
  sailSoonWhat: { de: 'Die Fähre fährt noch nicht. Hast du einen Code? Er kommt in die Einstellungen.', en: 'The ferry isn’t sailing yet. Got a code? It goes into the settings.' },
  skip: { de: 'Überfahrt überspringen', en: 'Skip the crossing' },
  notYet: { de: 'im Bau', en: 'being built' },
  guests: { de: 'und jedes Mal andere Urlaubsgäste', en: 'and different holidaymakers every time' },
  code: { de: 'Code', en: 'Code' },
  codeWhat: { de: 'Hast du einen Code bekommen? Er öffnet etwas Neues auf der Karte.', en: 'Did somebody give you a code? It opens something new on the map.' },
  codeGo: { de: 'Einlösen', en: 'Use it' },
  codeWrong: { de: 'Diesen Code gibt es nicht. Schau noch einmal nach, wie er geschrieben wird.', en: 'There’s no such code. Check how it’s spelled.' },
  codeSlow: { de: 'Das waren viele Versuche. In zehn Minuten geht es weiter.', en: 'That was a lot of tries. You can go on in ten minutes.' },
  codeOffline: { de: 'Der Code lässt sich gerade nicht prüfen. Bist du online?', en: 'The code can’t be checked just now. Are you online?' },
  codeOld: { de: 'Für die Insel gibt es einen neuen Code. Er kommt in die Einstellungen; was du dort gelöst hast, bleibt.', en: 'The island has a new code. It goes into the settings; what you solved there is kept.' },
  codeRight: { de: 'Die Fähre fährt. Sie liegt unten am Pier.', en: 'The ferry is sailing. It’s at the pier.' },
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
  forAll: { de: 'Für alle', en: 'For all' },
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

  welcomeTo: { de: 'Willkommen auf', en: 'Welcome to' },
  welcomePeople: { de: 'Jedes Mal andere Leute', en: 'Different people every time' },
  welcomePeopleText: { de: '30 Urlauber sind auf der Insel. In jedem Fall sind andere von ihnen dabei.', en: '30 holidaymakers are on the island. Each case has a new mix of them.' },
  welcomeRules: { de: 'Sätze, die für alle gelten', en: 'Rules for everybody' },
  welcomeRulesText: { de: 'Manchmal steht einer über den Karten, zum Beispiel: „{rule}“', en: 'Some cases have one above the cards, such as “{rule}”' },
  welcomeSea: { de: 'Wasser und Felsen', en: 'Water and rocks' },
  welcomeSeaText: { de: 'Dort kann niemand sein. Sonst gelten die Regeln aus der Stadt.', en: 'Nobody can be there. Everything else works as it does in town.' },
  welcomePlaces: { de: 'Fälle an zehn Orten', en: 'Cases in ten places' },
  welcomePlacesText: { de: 'Fang an, wo du willst. Die Fähre bringt dich jederzeit zurück.', en: 'Start wherever you like. The ferry takes you back whenever you want.' },
  welcomeGo: { de: 'Auf die Insel', en: 'Explore the island' },

  privacyCode: {
    de: 'Nur ein Code, den du eingibst, geht zur Prüfung an den Server, auch später bei jedem Start. Gespeichert wird er nur auf deinem Gerät.',
    en: 'Only a code you type goes to the server to be checked, and again whenever you open the app. It’s kept on your device only.',
  },

  guideNext: { de: 'Weiter', en: 'Next' },
  guideBack: { de: 'Zurück', en: 'Back' },
  guideSkip: { de: 'Schließen', en: 'Close' },
  guideDone: { de: 'Los geht’s', en: 'Let’s go' },
  guideNobody: { de: 'Hier steht niemand', en: 'Nobody stands here' },
  guideSomebody: { de: 'Hier kann jemand sein', en: 'Somebody can be here' },
  guide1: { de: 'Wer war allein mit Pierre?', en: 'Who was alone with Pierre?' },
  guide1Text: {
    de: 'Pierre liegt im Salon. Genau eine Person war mit ihm in diesem Raum, und die war es. Finde heraus, wo alle waren.',
    en: 'Pierre was found in the parlour. Exactly one person was in that room with him, and they did it. Work out where everybody was.',
  },
  guide2: { de: 'Jede Zeile, jede Spalte nur einmal', en: 'One person per row and column' },
  guide2Text: {
    de: 'In jeder Zeile und in jeder Spalte war genau eine Person. In Pierres Zeile und in seiner Spalte war also sonst niemand.',
    en: 'Every row and every column holds exactly one person. So nobody else was in Pierre’s row or in his column.',
  },
  guide3: { de: 'Alle Aussagen stimmen', en: 'Every statement is true' },
  guide3Text: {
    de: '„Neben“ heißt direkt links, rechts, darüber oder darunter, und im selben Raum. Schräg zählt nicht, durch eine Wand auch nicht.',
    en: '“Beside” means directly to the left, right, above or below, and in the same room. Diagonally doesn’t count, and neither does through a wall.',
  },
  guide4: { de: 'Person antippen, dann das Feld', en: 'Tap a person, then a square' },
  guide4Text: {
    de: 'Gelb leuchten die Felder, die noch gehen. Für Nadia bleibt nur eins. Ein Tipp auf sie nimmt sie wieder vom Plan. Wie viel Hilfe du bekommst, wählst du in den Einstellungen.',
    en: 'The squares still possible light up yellow. For Nadia there’s only one. Tap her on the plan to take her off again. How much help you get is up to you, in the settings.',
  },
  guide5: { de: 'Worauf jemand sein kann', en: 'What somebody can be on' },
  guide5Text: {
    de: 'Auf den meisten Möbeln steht niemand. Auf allem, worauf man sitzen, liegen oder stehen kann, kann jemand sein, muss aber nicht: Stühle, Bänke, Betten, Teppiche. Ein Bett ist zwei Felder lang.',
    en: 'Nobody stands on most of the furniture. Somebody can be on anything made to sit, lie or stand on, but nobody has to: chairs, benches, beds, rugs. A bed is two squares long.',
  },
  guide6: { de: 'Notizen helfen beim Knobeln', en: 'Notes help you think' },
  guide6Text: {
    de: 'Tipp auf ein leeres Feld und wähle, wer dort sein könnte. Mit dem Stift ziehst du über eine ganze Zeile oder Spalte und streichst sie.',
    en: 'Tap an empty square and choose who could be there. With the pencil, drag along a whole row or column to cross it off.',
  },
  guide7: { de: 'Alle gesetzt? Täter nennen!', en: 'Everybody placed? Name the killer!' },
  guide7Text: {
    de: 'Costa saß im Salon, allein mit Pierre: Er war es. Zu leicht? In den Einstellungen kannst du auch das Opfer selbst platzieren.',
    en: 'Costa was in the parlour, alone with Pierre, so he did it. Too easy? In the settings you can choose to place the victim yourself, too.',
  },
} as const;

type Key = keyof typeof STRINGS;

/** One string, with {placeholders} filled in. */
export function t(lang: Lang, key: Key, vars?: Record<string, string | number>): string {
  let text: string = STRINGS[key][lang];
  for (const [name, replacement] of Object.entries(vars ?? {})) {
    text = text.replaceAll(`{${name}}`, String(replacement));
  }
  return text;
}

export const difficultyName = (lang: Lang, difficulty: string): string =>
  t(lang, difficulty as Key);
