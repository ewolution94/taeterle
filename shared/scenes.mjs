// The crime scenes: eight floor plans, drawn by hand.
//
// A scene is the only part of a case that isn't generated. `map` is one letter per square,
// read left to right and top to bottom; the letters are the rooms in `rooms`, in order. An
// object stands on its square and nobody can stand there — you stand *beside* it, which means
// orthogonally next to it and in the same room.
//
// Rooms and objects carry their own prepositional phrase, because "in" + "Küche" is "in der
// Küche" and "neben" + "Herd" is "neben dem Herd": German articles can't be assembled from a
// bare noun, so the phrase is written out once, here.
//
// Every scene is checked by tests/scenes.test.mjs: the map is square, every room is one
// connected piece of at least three squares, objects sit on real squares and no two share one,
// the cast is as long as the grid is wide, and a legal placement exists at all.

/** @typedef {{key:string, de:string, en:string, inDe:string, inEn:string}} Room */
/** @typedef {{at:[number,number], icon:string, de:string, en:string, nebenDe:string, besideEn:string}} RawObject */

/** @type {{id:string,name:string,whenDe:string,whenEn:string,n:number,map:string[],rooms:Room[],objects:RawObject[],cast:{name:string,roleDe:string,roleEn:string}[]}[]} */
export const SCENES = [
  {
    id: 'mirabeau',
    name: 'Hôtel Mirabeau',
    whenDe: 'Erdgeschoss · 1.40 Uhr',
    whenEn: 'ground floor · 1.40 a.m.',
    n: 7,
    map: [
      'LLLLBBB',
      'LLLLBBB',
      'LLLLBBB',
      'KKKIIII',
      'KKKIIII',
      'KKKTTTT',
      'KKKTTTT',
    ],
    rooms: [
      { key: 'L', de: 'Lobby', en: 'Lobby', inDe: 'in der Lobby', inEn: 'in the Lobby' },
      { key: 'B', de: 'Bar', en: 'Bar', inDe: 'in der Bar', inEn: 'in the Bar' },
      { key: 'K', de: 'Küche', en: 'Kitchen', inDe: 'in der Küche', inEn: 'in the Kitchen' },
      { key: 'I', de: 'Bibliothek', en: 'Library', inDe: 'in der Bibliothek', inEn: 'in the Library' },
      { key: 'T', de: 'Terrasse', en: 'Terrace', inDe: 'auf der Terrasse', inEn: 'on the Terrace' },
    ],
    objects: [
      { at: [1, 1], icon: 'piano', de: 'Klavier', en: 'piano', nebenDe: 'neben dem Klavier', besideEn: 'beside the piano' },
      { at: [0, 5], icon: 'bar', de: 'Tresen', en: 'bar counter', nebenDe: 'neben dem Tresen', besideEn: 'beside the bar counter' },
      { at: [2, 6], icon: 'ice', de: 'Eiskübel', en: 'ice bucket', nebenDe: 'neben dem Eiskübel', besideEn: 'beside the ice bucket' },
      { at: [4, 1], icon: 'stove', de: 'Herd', en: 'stove', nebenDe: 'neben dem Herd', besideEn: 'beside the stove' },
      { at: [3, 5], icon: 'books', de: 'Bücherregal', en: 'bookcase', nebenDe: 'neben dem Bücherregal', besideEn: 'beside the bookcase' },
      { at: [6, 5], icon: 'fountain', de: 'Brunnen', en: 'fountain', nebenDe: 'neben dem Brunnen', besideEn: 'beside the fountain' },
      { at: [5, 0], icon: 'fridge', de: 'Kühlraum', en: 'cold store', nebenDe: 'neben dem Kühlraum', besideEn: 'beside the cold store' },
    ],
    cast: [
      { name: 'Delphine Roux', roleDe: 'die Inhaberin', roleEn: 'the owner' },
      { name: 'Pierre Hallé', roleDe: 'der Koch', roleEn: 'the chef' },
      { name: 'Nadia Imbert', roleDe: 'die Pianistin', roleEn: 'the pianist' },
      { name: 'Costa Vrettos', roleDe: 'der Nachtportier', roleEn: 'the night porter' },
      { name: 'Esther Lang', roleDe: 'Gast aus Zimmer 24', roleEn: 'the guest in room 24' },
      { name: 'Ivo Brandt', roleDe: 'der Barkeeper', roleEn: 'the barman' },
      { name: 'Thea Mazur', roleDe: 'die Buchhalterin', roleEn: 'the bookkeeper' },
    ],
  },
  {
    id: 'abendrot',
    name: 'Villa Abendrot',
    whenDe: 'Hauptgeschoss · kurz nach Mitternacht',
    whenEn: 'main floor · just after midnight',
    n: 7,
    map: [
      'SSSSEEE',
      'SSSSEEE',
      'SSSSEEE',
      'WWWWEEE',
      'WWWWAAA',
      'KKKKAAA',
      'KKKKAAA',
    ],
    rooms: [
      { key: 'S', de: 'Salon', en: 'Drawing room', inDe: 'im Salon', inEn: 'in the Drawing room' },
      { key: 'E', de: 'Esszimmer', en: 'Dining room', inDe: 'im Esszimmer', inEn: 'in the Dining room' },
      { key: 'W', de: 'Wintergarten', en: 'Conservatory', inDe: 'im Wintergarten', inEn: 'in the Conservatory' },
      { key: 'A', de: 'Arbeitszimmer', en: 'Study', inDe: 'im Arbeitszimmer', inEn: 'in the Study' },
      { key: 'K', de: 'Küche', en: 'Kitchen', inDe: 'in der Küche', inEn: 'in the Kitchen' },
    ],
    objects: [
      { at: [1, 1], icon: 'fireplace', de: 'Kamin', en: 'fireplace', nebenDe: 'neben dem Kamin', besideEn: 'beside the fireplace' },
      { at: [0, 3], icon: 'clock', de: 'Standuhr', en: 'grandfather clock', nebenDe: 'neben der Standuhr', besideEn: 'beside the grandfather clock' },
      { at: [1, 5], icon: 'table', de: 'Esstisch', en: 'dining table', nebenDe: 'neben dem Esstisch', besideEn: 'beside the dining table' },
      { at: [3, 1], icon: 'plant', de: 'Palme', en: 'palm', nebenDe: 'neben der Palme', besideEn: 'beside the palm' },
      { at: [5, 5], icon: 'desk', de: 'Schreibtisch', en: 'desk', nebenDe: 'neben dem Schreibtisch', besideEn: 'beside the desk' },
      { at: [6, 6], icon: 'safe', de: 'Tresor', en: 'safe', nebenDe: 'neben dem Tresor', besideEn: 'beside the safe' },
      { at: [6, 1], icon: 'stove', de: 'Herd', en: 'range', nebenDe: 'neben dem Herd', besideEn: 'beside the range' },
    ],
    cast: [
      { name: 'Hendrik Sattler', roleDe: 'der Hausherr', roleEn: 'the master of the house' },
      { name: 'Marlene Sattler', roleDe: 'seine Schwester', roleEn: 'his sister' },
      { name: 'Jonas Obermann', roleDe: 'der Notar', roleEn: 'the notary' },
      { name: 'Reni Falk', roleDe: 'die Köchin', roleEn: 'the cook' },
      { name: 'August Wiese', roleDe: 'der Gärtner', roleEn: 'the gardener' },
      { name: 'Paula Thiele', roleDe: 'die Nichte', roleEn: 'the niece' },
      { name: 'Konrad Brauer', roleDe: 'der Hausarzt', roleEn: 'the family doctor' },
    ],
  },
  {
    id: 'kolibri',
    name: 'Theater Kolibri',
    whenDe: 'nach der Vorstellung',
    whenEn: 'after the curtain',
    n: 7,
    map: [
      'GGGBBBB',
      'GGGBBBB',
      'FFFBBBB',
      'FFFFFOO',
      'FFFFFOO',
      'PPPPPOO',
      'PPPPPOO',
    ],
    rooms: [
      { key: 'G', de: 'Garderobe', en: 'Dressing room', inDe: 'in der Garderobe', inEn: 'in the Dressing room' },
      { key: 'B', de: 'Bühne', en: 'Stage', inDe: 'auf der Bühne', inEn: 'on the Stage' },
      { key: 'F', de: 'Foyer', en: 'Foyer', inDe: 'im Foyer', inEn: 'in the Foyer' },
      { key: 'O', de: 'Orchestergraben', en: 'Orchestra pit', inDe: 'im Orchestergraben', inEn: 'in the Orchestra pit' },
      { key: 'P', de: 'Fundus', en: 'Prop store', inDe: 'im Fundus', inEn: 'in the Prop store' },
    ],
    objects: [
      { at: [0, 1], icon: 'mirror', de: 'Schminkspiegel', en: 'dressing mirror', nebenDe: 'neben dem Schminkspiegel', besideEn: 'beside the dressing mirror' },
      { at: [1, 4], icon: 'curtain', de: 'Vorhang', en: 'curtain', nebenDe: 'neben dem Vorhang', besideEn: 'beside the curtain' },
      { at: [0, 6], icon: 'lamp', de: 'Scheinwerfer', en: 'spotlight', nebenDe: 'neben dem Scheinwerfer', besideEn: 'beside the spotlight' },
      { at: [3, 2], icon: 'ticket', de: 'Kasse', en: 'box office', nebenDe: 'neben der Kasse', besideEn: 'beside the box office' },
      { at: [4, 4], icon: 'bench', de: 'Bank', en: 'bench', nebenDe: 'neben der Bank', besideEn: 'beside the bench' },
      { at: [4, 6], icon: 'harp', de: 'Harfe', en: 'harp', nebenDe: 'neben der Harfe', besideEn: 'beside the harp' },
      { at: [6, 1], icon: 'trunk', de: 'Requisitenkiste', en: 'prop trunk', nebenDe: 'neben der Requisitenkiste', besideEn: 'beside the prop trunk' },
      { at: [5, 4], icon: 'rail', de: 'Kostümstange', en: 'costume rail', nebenDe: 'neben der Kostümstange', besideEn: 'beside the costume rail' },
    ],
    cast: [
      { name: 'Vera Komnick', roleDe: 'die Hauptdarstellerin', roleEn: 'the leading lady' },
      { name: 'Lennart Rosé', roleDe: 'der Regisseur', roleEn: 'the director' },
      { name: 'Mo Haddad', roleDe: 'die Inspizientin', roleEn: 'the stage manager' },
      { name: 'Bruno Welk', roleDe: 'der Bühnenbildner', roleEn: 'the set designer' },
      { name: 'Sanne Vogt', roleDe: 'die Harfenistin', roleEn: 'the harpist' },
      { name: 'Ottilie März', roleDe: 'die Garderobiere', roleEn: 'the wardrobe mistress' },
      { name: 'Kurt Pflug', roleDe: 'der Pförtner', roleEn: 'the stage doorman' },
    ],
  },
  {
    id: 'steinhaus',
    name: 'Museum Steinhaus',
    whenDe: 'nach Schließung',
    whenEn: 'after closing',
    n: 7,
    map: [
      'AAAAGGG',
      'AAAAGGG',
      'AAAAGGG',
      'KKKKGGG',
      'KKKRRRH',
      'KKKRRRH',
      'KKKRRRH',
    ],
    rooms: [
      { key: 'A', de: 'Antikensaal', en: 'Antiquities', inDe: 'im Antikensaal', inEn: 'in Antiquities' },
      { key: 'G', de: 'Gemäldesaal', en: 'Paintings', inDe: 'im Gemäldesaal', inEn: 'in Paintings' },
      { key: 'K', de: 'Kasse', en: 'Front desk', inDe: 'an der Kasse', inEn: 'at the Front desk' },
      { key: 'R', de: 'Archiv', en: 'Archive', inDe: 'im Archiv', inEn: 'in the Archive' },
      { key: 'H', de: 'Innenhof', en: 'Courtyard', inDe: 'im Innenhof', inEn: 'in the Courtyard' },
    ],
    objects: [
      { at: [1, 1], icon: 'statue', de: 'Standbild', en: 'statue', nebenDe: 'neben dem Standbild', besideEn: 'beside the statue' },
      { at: [2, 3], icon: 'column', de: 'Säule', en: 'column', nebenDe: 'neben der Säule', besideEn: 'beside the column' },
      { at: [1, 5], icon: 'painting', de: 'Altarbild', en: 'altarpiece', nebenDe: 'neben dem Altarbild', besideEn: 'beside the altarpiece' },
      { at: [3, 6], icon: 'bench', de: 'Sitzbank', en: 'bench', nebenDe: 'neben der Sitzbank', besideEn: 'beside the bench' },
      { at: [5, 1], icon: 'till', de: 'Kassentresen', en: 'till', nebenDe: 'neben dem Kassentresen', besideEn: 'beside the till' },
      { at: [5, 4], icon: 'shelf', de: 'Aktenregal', en: 'shelving', nebenDe: 'neben dem Aktenregal', besideEn: 'beside the shelving' },
      { at: [5, 6], icon: 'plant', de: 'Lorbeerbaum', en: 'laurel tree', nebenDe: 'neben dem Lorbeerbaum', besideEn: 'beside the laurel tree' },
    ],
    cast: [
      { name: 'Irmgard Steen', roleDe: 'die Direktorin', roleEn: 'the director' },
      { name: 'Said Khoury', roleDe: 'der Restaurator', roleEn: 'the restorer' },
      { name: 'Bettina Loos', roleDe: 'die Kuratorin', roleEn: 'the curator' },
      { name: 'Rolf Gerke', roleDe: 'der Nachtwächter', roleEn: 'the night watchman' },
      { name: 'Milena Fabri', roleDe: 'die Leihgeberin', roleEn: 'the lender' },
      { name: 'Anton Pries', roleDe: 'der Archivar', roleEn: 'the archivist' },
      { name: 'Gitta Nowak', roleDe: 'die Kassiererin', roleEn: 'the cashier' },
    ],
  },
  {
    id: 'seebad',
    name: 'Seebad Kranich',
    whenDe: 'nach dem letzten Gast',
    whenEn: 'after the last swimmer',
    n: 7,
    map: [
      'UUUUBBB',
      'UUUUBBB',
      'UUUBBBB',
      'SSSBBBB',
      'SSSCCCC',
      'SSSCCCC',
      'SSSCCCC',
    ],
    rooms: [
      { key: 'U', de: 'Umkleide', en: 'Changing room', inDe: 'in der Umkleide', inEn: 'in the Changing room' },
      { key: 'B', de: 'Schwimmhalle', en: 'Pool hall', inDe: 'in der Schwimmhalle', inEn: 'in the Pool hall' },
      { key: 'S', de: 'Sauna', en: 'Sauna', inDe: 'in der Sauna', inEn: 'in the Sauna' },
      { key: 'C', de: 'Café', en: 'Café', inDe: 'im Café', inEn: 'in the Café' },
    ],
    objects: [
      { at: [0, 1], icon: 'locker', de: 'Spind', en: 'locker', nebenDe: 'neben dem Spind', besideEn: 'beside the locker' },
      { at: [2, 2], icon: 'bench', de: 'Umkleidebank', en: 'changing bench', nebenDe: 'neben der Umkleidebank', besideEn: 'beside the changing bench' },
      { at: [1, 5], icon: 'ladder', de: 'Beckenleiter', en: 'pool ladder', nebenDe: 'neben der Beckenleiter', besideEn: 'beside the pool ladder' },
      { at: [3, 4], icon: 'lamp', de: 'Hallenlampe', en: 'hall lamp', nebenDe: 'neben der Hallenlampe', besideEn: 'beside the hall lamp' },
      { at: [5, 1], icon: 'stove', de: 'Saunaofen', en: 'sauna stove', nebenDe: 'neben dem Saunaofen', besideEn: 'beside the sauna stove' },
      { at: [5, 4], icon: 'table', de: 'Cafétisch', en: 'café table', nebenDe: 'neben dem Cafétisch', besideEn: 'beside the café table' },
      { at: [6, 6], icon: 'clock', de: 'Hallenuhr', en: 'hall clock', nebenDe: 'neben der Hallenuhr', besideEn: 'beside the hall clock' },
    ],
    cast: [
      { name: 'Linn Ahrens', roleDe: 'die Bademeisterin', roleEn: 'the pool attendant' },
      { name: 'Yusuf Demir', roleDe: 'der Schwimmtrainer', roleEn: 'the swimming coach' },
      { name: 'Carla Benz', roleDe: 'die Kassiererin', roleEn: 'the cashier' },
      { name: 'Udo Reinke', roleDe: 'der Hausmeister', roleEn: 'the caretaker' },
      { name: 'Svea Kortmann', roleDe: 'die Stammgästin', roleEn: 'the regular' },
      { name: 'Timo Barg', roleDe: 'der Saunameister', roleEn: 'the sauna master' },
      { name: 'Helga Pietsch', roleDe: 'die Cafébetreiberin', roleEn: 'the café owner' },
    ],
  },
  {
    id: 'nordwind',
    name: 'Frachter Nordwind',
    whenDe: 'Hauptdeck · vierte Nacht auf See',
    whenEn: 'main deck · the fourth night at sea',
    n: 7,
    map: [
      'MMMBBBB',
      'MMMBBBB',
      'MMMMBBB',
      'KKKMBBB',
      'KKKMMMM',
      'KKKLLLL',
      'KKKLLLL',
    ],
    rooms: [
      { key: 'M', de: 'Messe', en: 'Mess', inDe: 'in der Messe', inEn: 'in the Mess' },
      { key: 'B', de: 'Brücke', en: 'Bridge', inDe: 'auf der Brücke', inEn: 'on the Bridge' },
      { key: 'K', de: 'Kombüse', en: 'Galley', inDe: 'in der Kombüse', inEn: 'in the Galley' },
      { key: 'L', de: 'Laderaum', en: 'Hold', inDe: 'im Laderaum', inEn: 'in the Hold' },
    ],
    objects: [
      { at: [1, 1], icon: 'table', de: 'Messetisch', en: 'mess table', nebenDe: 'neben dem Messetisch', besideEn: 'beside the mess table' },
      { at: [0, 4], icon: 'wheel', de: 'Steuerrad', en: 'wheel', nebenDe: 'neben dem Steuerrad', besideEn: 'beside the wheel' },
      { at: [2, 6], icon: 'lamp', de: 'Positionslampe', en: 'running light', nebenDe: 'neben der Positionslampe', besideEn: 'beside the running light' },
      { at: [4, 1], icon: 'stove', de: 'Schiffsherd', en: 'galley range', nebenDe: 'neben dem Schiffsherd', besideEn: 'beside the galley range' },
      { at: [6, 1], icon: 'fridge', de: 'Proviantkühlung', en: 'provisions chiller', nebenDe: 'neben der Proviantkühlung', besideEn: 'beside the provisions chiller' },
      { at: [6, 4], icon: 'crate', de: 'Frachtkiste', en: 'cargo crate', nebenDe: 'neben der Frachtkiste', besideEn: 'beside the cargo crate' },
      { at: [5, 6], icon: 'ladder', de: 'Niedergang', en: 'companion ladder', nebenDe: 'neben dem Niedergang', besideEn: 'beside the companion ladder' },
    ],
    cast: [
      { name: 'Mads Oleander', roleDe: 'der Kapitän', roleEn: 'the captain' },
      { name: 'Ines Garre', roleDe: 'die Erste Offizierin', roleEn: 'the first officer' },
      { name: 'Samu Kekkonen', roleDe: 'der Smutje', roleEn: 'the ship’s cook' },
      { name: 'Ratko Lis', roleDe: 'der Maschinist', roleEn: 'the engineer' },
      { name: 'Bea Törnquist', roleDe: 'die Funkerin', roleEn: 'the radio operator' },
      { name: 'Nils Hauge', roleDe: 'der Bootsmann', roleEn: 'the bosun' },
      { name: 'Ilka Pelz', roleDe: 'die Reederei-Inspektorin', roleEn: 'the line’s inspector' },
    ],
  },
  {
    id: 'wendelstein',
    name: 'Berghütte Wendelstein',
    whenDe: 'im Schneesturm',
    whenEn: 'in the blizzard',
    n: 6,
    map: [
      'SSSTTT',
      'SSSTTT',
      'SSSTTT',
      'KKKTTT',
      'KKKLLL',
      'KKKLLL',
    ],
    rooms: [
      { key: 'S', de: 'Stube', en: 'Parlour', inDe: 'in der Stube', inEn: 'in the Parlour' },
      { key: 'T', de: 'Schlafsaal', en: 'Dormitory', inDe: 'im Schlafsaal', inEn: 'in the Dormitory' },
      { key: 'K', de: 'Küche', en: 'Kitchen', inDe: 'in der Küche', inEn: 'in the Kitchen' },
      { key: 'L', de: 'Trockenraum', en: 'Drying room', inDe: 'im Trockenraum', inEn: 'in the Drying room' },
    ],
    objects: [
      { at: [1, 1], icon: 'fireplace', de: 'Kachelofen', en: 'tiled stove', nebenDe: 'neben dem Kachelofen', besideEn: 'beside the tiled stove' },
      { at: [0, 4], icon: 'bed', de: 'Etagenbett', en: 'bunk', nebenDe: 'neben dem Etagenbett', besideEn: 'beside the bunk' },
      { at: [3, 5], icon: 'lamp', de: 'Sturmlaterne', en: 'storm lantern', nebenDe: 'neben der Sturmlaterne', besideEn: 'beside the storm lantern' },
      { at: [5, 1], icon: 'stove', de: 'Herd', en: 'range', nebenDe: 'neben dem Herd', besideEn: 'beside the range' },
      { at: [5, 4], icon: 'rail', de: 'Trockenstange', en: 'drying rail', nebenDe: 'neben der Trockenstange', besideEn: 'beside the drying rail' },
      { at: [2, 2], icon: 'table', de: 'Stammtisch', en: 'long table', nebenDe: 'neben dem Stammtisch', besideEn: 'beside the long table' },
    ],
    cast: [
      { name: 'Toni Brugger', roleDe: 'der Hüttenwirt', roleEn: 'the hut warden' },
      { name: 'Gesa Lindt', roleDe: 'die Bergführerin', roleEn: 'the mountain guide' },
      { name: 'Felix Amann', roleDe: 'der Meteorologe', roleEn: 'the meteorologist' },
      { name: 'Judith Rapp', roleDe: 'die Fotografin', roleEn: 'the photographer' },
      { name: 'Enzo Pedretti', roleDe: 'der Skilehrer', roleEn: 'the ski instructor' },
      { name: 'Walburga Senn', roleDe: 'die Wanderin', roleEn: 'the hiker' },
    ],
  },
  {
    id: 'sternwarte',
    name: 'Sternwarte Hohenbruch',
    whenDe: 'Neumond · 3.15 Uhr',
    whenEn: 'new moon · 3.15 a.m.',
    n: 6,
    map: [
      'KKKWWW',
      'KKKWWW',
      'RRRWWW',
      'RRRAAA',
      'RRRAAA',
      'RRRAAA',
    ],
    rooms: [
      { key: 'K', de: 'Kuppel', en: 'Dome', inDe: 'in der Kuppel', inEn: 'in the Dome' },
      { key: 'W', de: 'Werkstatt', en: 'Workshop', inDe: 'in der Werkstatt', inEn: 'in the Workshop' },
      { key: 'R', de: 'Rechenraum', en: 'Computing room', inDe: 'im Rechenraum', inEn: 'in the Computing room' },
      { key: 'A', de: 'Archiv', en: 'Plate archive', inDe: 'im Archiv', inEn: 'in the Plate archive' },
    ],
    objects: [
      { at: [0, 1], icon: 'telescope', de: 'Fernrohr', en: 'telescope', nebenDe: 'neben dem Fernrohr', besideEn: 'beside the telescope' },
      { at: [1, 4], icon: 'desk', de: 'Werkbank', en: 'workbench', nebenDe: 'neben der Werkbank', besideEn: 'beside the workbench' },
      { at: [3, 1], icon: 'clock', de: 'Pendeluhr', en: 'pendulum clock', nebenDe: 'neben der Pendeluhr', besideEn: 'beside the pendulum clock' },
      { at: [5, 2], icon: 'desk', de: 'Rechenpult', en: 'calculating desk', nebenDe: 'neben dem Rechenpult', besideEn: 'beside the calculating desk' },
      { at: [4, 4], icon: 'shelf', de: 'Plattenschrank', en: 'plate cabinet', nebenDe: 'neben dem Plattenschrank', besideEn: 'beside the plate cabinet' },
      { at: [2, 5], icon: 'ladder', de: 'Kuppelleiter', en: 'dome ladder', nebenDe: 'neben der Kuppelleiter', besideEn: 'beside the dome ladder' },
    ],
    cast: [
      { name: 'Erik Lindqvist', roleDe: 'der Observatoriumsleiter', roleEn: 'the head of the observatory' },
      { name: 'Hanne Schütt', roleDe: 'die Astronomin', roleEn: 'the astronomer' },
      { name: 'Vikram Rao', roleDe: 'der Doktorand', roleEn: 'the doctoral student' },
      { name: 'Edda Mohr', roleDe: 'die Rechnerin', roleEn: 'the computer' },
      { name: 'Bodo Kranz', roleDe: 'der Feinmechaniker', roleEn: 'the instrument maker' },
      { name: 'Luise Perl', roleDe: 'die Nachtassistentin', roleEn: 'the night assistant' },
    ],
  },
];

/** Turn a scene from the table above into the form the solver and the page use. */
export function prepare(raw) {
  const n = raw.n;
  const room = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const key = raw.map[r][c];
      const index = raw.rooms.findIndex((x) => x.key === key);
      if (index < 0) throw new Error(`${raw.id}: no room for "${key}"`);
      room.push(index);
    }
  }
  const objects = raw.objects.map((o) => ({ ...o, cell: o.at[0] * n + o.at[1] }));
  return { ...raw, room, objects };
}

/** Every scene, ready to use. */
export const scenes = SCENES.map(prepare);
export const sceneById = (id) => scenes.find((s) => s.id === id);
