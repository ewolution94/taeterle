// The crime scenes: ten floor plans, drawn by hand. Two of them, the grand hotel and the station, are
// 9×9 with nine people: the large cases.
//
// A scene is the only part of a case that isn't generated. `map` is one letter per square,
// read left to right and top to bottom; the letters are the rooms in `rooms`, in order. An
// object stands on its square and nobody can stand there — you stand *beside* it, which means
// orthogonally next to it and in the same room. Unless it's made to sit or lie on (`seat`, its kind: a bunk,
// a bench, a sofa, a lounger): then somebody can be on it as well. A seat (`seats`, by kind, SEATS in clues.mjs)
// only ever has somebody on it, never beside it. The seats went onto squares that were empty (2026-12-23), so every case
// from before them kept its answer. A bed is one piece on two squares, from its head to its foot: `at` (and
// a seat's entry) then has four numbers, row and column of either end.
//
// Rooms and objects carry their own prepositional phrase, because "in" + "Küche" is "in der
// Küche" and "neben" + "Herd" is "neben dem Herd": German articles can't be assembled from a
// bare noun, so the phrase is written out once, here.
//
// Every scene is checked by tests/scenes.test.mjs: the map is square, every room is one
// connected piece of at least three squares, objects sit on real squares and no two share one,
// the cast is as long as the grid is wide, and a legal placement exists at all.

// A room's `floor` is what it's laid with (src/components/Floor.svelte), never the same as the room
// next door; `outside` rooms have no windows. The scene's `ground` is what the building stands on
// (src/components/Ground.svelte).

// A person's `face` is Folio's agent emblem (CDNMS's avatars): hat, hair, face, collar, skin.
// tests/scenes.test.mjs holds them to the emblem's ranges and tells everybody in a scene apart.

import { CROWD, ISLAND } from './island.mjs';

/** @typedef {{key:string, floor:string, outside?:boolean, de:string, en:string, inDe:string, inEn:string}} Room */
/** @typedef {{at:number[], icon:string, seat?:string, de:string, en:string, nebenDe:string, besideEn:string}} RawObject */

/** @type {{id:string,nameDe:string,nameEn:string,whenDe:string,whenEn:string,ground:string,n:number,map:string[],rooms:Room[],objects:RawObject[],seats:Record<string,number[][]>,cast:{name:string,face:number[],roleDe:string,roleEn:string}[]}[]} */
export const SCENES = [
  {
    id: 'mirabeau',
    nameDe: 'Hôtel Mirabeau',
    nameEn: 'Hôtel Mirabeau',
    whenDe: 'Erdgeschoss · 1.40 Uhr',
    whenEn: 'ground floor · 1.40 a.m.',
    ground: 'paving',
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
      { key: 'L', floor: 'checker', de: 'Lobby', en: 'Lobby', inDe: 'in der Lobby', inEn: 'in the Lobby' },
      { key: 'B', floor: 'red', de: 'Bar', en: 'Bar', inDe: 'in der Bar', inEn: 'in the Bar' },
      { key: 'K', floor: 'tile', de: 'Küche', en: 'Kitchen', inDe: 'in der Küche', inEn: 'in the Kitchen' },
      { key: 'I', floor: 'parquet', de: 'Bibliothek', en: 'Library', inDe: 'in der Bibliothek', inEn: 'in the Library' },
      { key: 'T', floor: 'stone', outside: true, de: 'Terrasse', en: 'Terrace', inDe: 'auf der Terrasse', inEn: 'on the Terrace' },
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
    seats: { armchair: [[0, 2], [1, 4], [4, 3]] },
    cast: [
      { name: 'Delphine Roux', face: [0, 5, 14, 8, 0], roleDe: 'die Inhaberin', roleEn: 'the owner' },
      { name: 'Pierre Hallé', face: [0, 1, 6, 4, 1], roleDe: 'der Koch', roleEn: 'the chef' },
      { name: 'Nadia Imbert', face: [0, 6, 13, 3, 2], roleDe: 'die Pianistin', roleEn: 'the pianist' },
      { name: 'Costa Vrettos', face: [3, 0, 7, 1, 2], roleDe: 'der Nachtportier', roleEn: 'the night porter' },
      { name: 'Esther Lang', face: [10, 3, 10, 10, 0], roleDe: 'Gast aus Zimmer 24', roleEn: 'the guest in room 24' },
      { name: 'Ivo Brandt', face: [0, 0, 12, 2, 0], roleDe: 'der Barkeeper', roleEn: 'the barman' },
      { name: 'Thea Mazur', face: [0, 3, 3, 9, 1], roleDe: 'die Buchhalterin', roleEn: 'the bookkeeper' },
    ],
  },
  {
    id: 'abendrot',
    nameDe: 'Villa Abendrot',
    nameEn: 'Sunset Villa',
    whenDe: 'Hauptgeschoss · kurz nach Mitternacht',
    whenEn: 'main floor · just after midnight',
    ground: 'lawn',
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
      { key: 'S', floor: 'parquet', de: 'Salon', en: 'Drawing room', inDe: 'im Salon', inEn: 'in the Drawing room' },
      { key: 'E', floor: 'red', de: 'Esszimmer', en: 'Dining room', inDe: 'im Esszimmer', inEn: 'in the Dining room' },
      { key: 'W', floor: 'stone', de: 'Wintergarten', en: 'Conservatory', inDe: 'im Wintergarten', inEn: 'in the Conservatory' },
      { key: 'A', floor: 'green', de: 'Arbeitszimmer', en: 'Study', inDe: 'im Arbeitszimmer', inEn: 'in the Study' },
      { key: 'K', floor: 'tile', de: 'Küche', en: 'Kitchen', inDe: 'in der Küche', inEn: 'in the Kitchen' },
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
    seats: { armchair: [[0, 1], [3, 3], [6, 5]] },
    cast: [
      { name: 'Hendrik Sattler', face: [0, 1, 2, 2, 0], roleDe: 'der Hausherr', roleEn: 'the master of the house' },
      { name: 'Marlene Sattler', face: [0, 6, 12, 8, 0], roleDe: 'seine Schwester', roleEn: 'his sister' },
      { name: 'Jonas Obermann', face: [3, 0, 3, 1, 1], roleDe: 'der Notar', roleEn: 'the notary' },
      { name: 'Reni Falk', face: [12, 6, 0, 6, 1], roleDe: 'die Köchin', roleEn: 'the cook' },
      { name: 'August Wiese', face: [11, 0, 7, 6, 1], roleDe: 'der Gärtner', roleEn: 'the gardener' },
      { name: 'Paula Thiele', face: [0, 7, 11, 9, 0], roleDe: 'die Nichte', roleEn: 'the niece' },
      { name: 'Konrad Brauer', face: [0, 0, 6, 1, 0], roleDe: 'der Hausarzt', roleEn: 'the family doctor' },
    ],
  },
  {
    id: 'kolibri',
    nameDe: 'Theater Kolibri',
    nameEn: 'Hummingbird Theatre',
    whenDe: 'nach der Vorstellung',
    whenEn: 'after the curtain',
    ground: 'plaza',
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
      { key: 'G', floor: 'plum', de: 'Garderobe', en: 'Dressing room', inDe: 'in der Garderobe', inEn: 'in the Dressing room' },
      { key: 'B', floor: 'wood', de: 'Bühne', en: 'Stage', inDe: 'auf der Bühne', inEn: 'on the Stage' },
      { key: 'F', floor: 'red', de: 'Foyer', en: 'Foyer', inDe: 'im Foyer', inEn: 'in the Foyer' },
      { key: 'O', floor: 'blue', de: 'Orchestergraben', en: 'Orchestra pit', inDe: 'im Orchestergraben', inEn: 'in the Orchestra pit' },
      { key: 'P', floor: 'concrete', de: 'Fundus', en: 'Prop store', inDe: 'im Fundus', inEn: 'in the Prop store' },
    ],
    objects: [
      { at: [0, 1], icon: 'mirror', de: 'Schminkspiegel', en: 'dressing mirror', nebenDe: 'neben dem Schminkspiegel', besideEn: 'beside the dressing mirror' },
      { at: [1, 4], icon: 'curtain', de: 'Vorhang', en: 'curtain', nebenDe: 'neben dem Vorhang', besideEn: 'beside the curtain' },
      { at: [0, 6], icon: 'lamp', de: 'Scheinwerfer', en: 'spotlight', nebenDe: 'neben dem Scheinwerfer', besideEn: 'beside the spotlight' },
      { at: [3, 2], icon: 'ticket', de: 'Kasse', en: 'box office', nebenDe: 'neben der Kasse', besideEn: 'beside the box office' },
      { at: [4, 4], icon: 'bench', seat: 'bench', de: 'Bank', en: 'bench', nebenDe: 'neben der Bank', besideEn: 'beside the bench' },
      { at: [4, 6], icon: 'harp', de: 'Harfe', en: 'harp', nebenDe: 'neben der Harfe', besideEn: 'beside the harp' },
      { at: [6, 1], icon: 'trunk', de: 'Requisitenkiste', en: 'prop trunk', nebenDe: 'neben der Requisitenkiste', besideEn: 'beside the prop trunk' },
      { at: [5, 4], icon: 'rail', de: 'Kostümstange', en: 'costume rail', nebenDe: 'neben der Kostümstange', besideEn: 'beside the costume rail' },
    ],
    seats: { chair: [[4, 1], [3, 5], [0, 2]] },
    cast: [
      { name: 'Vera Komnick', face: [0, 5, 14, 10, 0], roleDe: 'die Hauptdarstellerin', roleEn: 'the leading lady' },
      { name: 'Lennart Rosé', face: [4, 0, 10, 4, 0], roleDe: 'der Regisseur', roleEn: 'the director' },
      { name: 'Mo Haddad', face: [0, 2, 9, 3, 3], roleDe: 'die Inspizientin', roleEn: 'the stage manager' },
      { name: 'Bruno Welk', face: [5, 0, 7, 6, 1], roleDe: 'der Bühnenbildner', roleEn: 'the set designer' },
      { name: 'Sanne Vogt', face: [0, 4, 13, 9, 0], roleDe: 'die Harfenistin', roleEn: 'the harpist' },
      { name: 'Ottilie März', face: [12, 6, 3, 8, 1], roleDe: 'die Garderobiere', roleEn: 'the wardrobe mistress' },
      { name: 'Kurt Pflug', face: [3, 1, 6, 1, 0], roleDe: 'der Pförtner', roleEn: 'the stage doorman' },
    ],
  },
  {
    id: 'steinhaus',
    nameDe: 'Museum Steinhaus',
    nameEn: 'Stonehouse Museum',
    whenDe: 'nach Schließung',
    whenEn: 'after closing',
    ground: 'gravel',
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
      { key: 'A', floor: 'stone', de: 'Antikensaal', en: 'Antiquities', inDe: 'im Antikensaal', inEn: 'in Antiquities' },
      { key: 'G', floor: 'parquet', de: 'Gemäldesaal', en: 'Paintings', inDe: 'im Gemäldesaal', inEn: 'in Paintings' },
      { key: 'K', floor: 'checker', de: 'Kasse', en: 'Front desk', inDe: 'an der Kasse', inEn: 'at the Front desk' },
      { key: 'R', floor: 'concrete', de: 'Archiv', en: 'Archive', inDe: 'im Archiv', inEn: 'in the Archive' },
      { key: 'H', floor: 'grass', outside: true, de: 'Innenhof', en: 'Courtyard', inDe: 'im Innenhof', inEn: 'in the Courtyard' },
    ],
    objects: [
      { at: [1, 1], icon: 'statue', de: 'Standbild', en: 'statue', nebenDe: 'neben dem Standbild', besideEn: 'beside the statue' },
      { at: [2, 3], icon: 'column', de: 'Säule', en: 'column', nebenDe: 'neben der Säule', besideEn: 'beside the column' },
      { at: [1, 5], icon: 'painting', de: 'Altarbild', en: 'altarpiece', nebenDe: 'neben dem Altarbild', besideEn: 'beside the altarpiece' },
      { at: [3, 6], icon: 'bench', seat: 'bench', de: 'Sitzbank', en: 'bench', nebenDe: 'neben der Sitzbank', besideEn: 'beside the bench' },
      { at: [5, 1], icon: 'till', de: 'Kassentresen', en: 'till', nebenDe: 'neben dem Kassentresen', besideEn: 'beside the till' },
      { at: [5, 4], icon: 'shelf', de: 'Aktenregal', en: 'shelving', nebenDe: 'neben dem Aktenregal', besideEn: 'beside the shelving' },
      { at: [5, 6], icon: 'plant', de: 'Lorbeerbaum', en: 'laurel tree', nebenDe: 'neben dem Lorbeerbaum', besideEn: 'beside the laurel tree' },
    ],
    seats: { chair: [[5, 5], [3, 1], [1, 4]] },
    cast: [
      { name: 'Irmgard Steen', face: [0, 6, 3, 8, 0], roleDe: 'die Direktorin', roleEn: 'the director' },
      { name: 'Said Khoury', face: [0, 2, 7, 3, 2], roleDe: 'der Restaurator', roleEn: 'the restorer' },
      { name: 'Bettina Loos', face: [0, 3, 14, 4, 1], roleDe: 'die Kuratorin', roleEn: 'the curator' },
      { name: 'Rolf Gerke', face: [5, 0, 6, 7, 0], roleDe: 'der Nachtwächter', roleEn: 'the night watchman' },
      { name: 'Milena Fabri', face: [11, 5, 1, 10, 1], roleDe: 'die Leihgeberin', roleEn: 'the lender' },
      { name: 'Anton Pries', face: [0, 1, 3, 2, 0], roleDe: 'der Archivar', roleEn: 'the archivist' },
      { name: 'Gitta Nowak', face: [0, 7, 13, 7, 1], roleDe: 'die Kassiererin', roleEn: 'the cashier' },
    ],
  },
  {
    id: 'seebad',
    nameDe: 'Seebad Kranich',
    nameEn: 'Crane Lido',
    whenDe: 'nach dem letzten Gast',
    whenEn: 'after the last swimmer',
    ground: 'sand',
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
      { key: 'U', floor: 'tile', de: 'Umkleide', en: 'Changing room', inDe: 'in der Umkleide', inEn: 'in the Changing room' },
      { key: 'B', floor: 'pool', de: 'Schwimmhalle', en: 'Pool hall', inDe: 'in der Schwimmhalle', inEn: 'in the Pool hall' },
      { key: 'S', floor: 'wood', de: 'Sauna', en: 'Sauna', inDe: 'in der Sauna', inEn: 'in the Sauna' },
      { key: 'C', floor: 'checker', de: 'Café', en: 'Café', inDe: 'im Café', inEn: 'in the Café' },
    ],
    objects: [
      { at: [0, 1], icon: 'locker', de: 'Spind', en: 'locker', nebenDe: 'neben dem Spind', besideEn: 'beside the locker' },
      { at: [2, 2], icon: 'bench', seat: 'bench', de: 'Umkleidebank', en: 'changing bench', nebenDe: 'neben der Umkleidebank', besideEn: 'beside the changing bench' },
      { at: [1, 5], icon: 'ladder', de: 'Beckenleiter', en: 'pool ladder', nebenDe: 'neben der Beckenleiter', besideEn: 'beside the pool ladder' },
      { at: [3, 4], icon: 'lamp', de: 'Hallenlampe', en: 'hall lamp', nebenDe: 'neben der Hallenlampe', besideEn: 'beside the hall lamp' },
      { at: [5, 1], icon: 'stove', de: 'Saunaofen', en: 'sauna stove', nebenDe: 'neben dem Saunaofen', besideEn: 'beside the sauna stove' },
      { at: [5, 4], icon: 'table', de: 'Cafétisch', en: 'café table', nebenDe: 'neben dem Cafétisch', besideEn: 'beside the café table' },
      { at: [6, 6], icon: 'clock', de: 'Hallenuhr', en: 'hall clock', nebenDe: 'neben der Hallenuhr', besideEn: 'beside the hall clock' },
    ],
    seats: { towel: [[1, 0], [2, 4], [3, 6]] },
    cast: [
      { name: 'Linn Ahrens', face: [0, 7, 0, 7, 1], roleDe: 'die Bademeisterin', roleEn: 'the pool attendant' },
      { name: 'Yusuf Demir', face: [0, 0, 7, 5, 2], roleDe: 'der Schwimmtrainer', roleEn: 'the swimming coach' },
      { name: 'Carla Benz', face: [0, 3, 3, 6, 0], roleDe: 'die Kassiererin', roleEn: 'the cashier' },
      { name: 'Udo Reinke', face: [5, 1, 6, 6, 1], roleDe: 'der Hausmeister', roleEn: 'the caretaker' },
      { name: 'Svea Kortmann', face: [11, 5, 1, 4, 0], roleDe: 'die Stammgästin', roleEn: 'the regular' },
      { name: 'Timo Barg', face: [0, 1, 11, 5, 1], roleDe: 'der Saunameister', roleEn: 'the sauna master' },
      { name: 'Helga Pietsch', face: [12, 6, 14, 9, 0], roleDe: 'die Cafébetreiberin', roleEn: 'the café owner' },
    ],
  },
  {
    id: 'nordwind',
    nameDe: 'Frachter Nordwind',
    nameEn: 'Freighter Northwind',
    whenDe: 'Hauptdeck · vierte Nacht auf See',
    whenEn: 'main deck · the fourth night at sea',
    ground: 'sea',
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
      { key: 'M', floor: 'wood', de: 'Messe', en: 'Mess', inDe: 'in der Messe', inEn: 'in the Mess' },
      { key: 'B', floor: 'blue', de: 'Brücke', en: 'Bridge', inDe: 'auf der Brücke', inEn: 'on the Bridge' },
      { key: 'K', floor: 'tile', de: 'Kombüse', en: 'Galley', inDe: 'in der Kombüse', inEn: 'in the Galley' },
      { key: 'L', floor: 'concrete', de: 'Laderaum', en: 'Hold', inDe: 'im Laderaum', inEn: 'in the Hold' },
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
    seats: { chair: [[1, 3], [2, 2], [6, 2]], coil: [[5, 4], [6, 6]] },
    cast: [
      { name: 'Mads Oleander', face: [2, 0, 7, 0, 1], roleDe: 'der Kapitän', roleEn: 'the captain' },
      { name: 'Ines Garre', face: [4, 6, 12, 0, 2], roleDe: 'die Erste Offizierin', roleEn: 'the first officer' },
      { name: 'Samu Kekkonen', face: [0, 1, 6, 4, 0], roleDe: 'der Smutje', roleEn: 'the ship’s cook' },
      { name: 'Ratko Lis', face: [5, 0, 12, 3, 1], roleDe: 'der Maschinist', roleEn: 'the engineer' },
      { name: 'Bea Törnquist', face: [0, 3, 9, 3, 0], roleDe: 'die Funkerin', roleEn: 'the radio operator' },
      { name: 'Nils Hauge', face: [8, 0, 4, 0, 1], roleDe: 'der Bootsmann', roleEn: 'the bosun' },
      { name: 'Wiebke Pelz', face: [1, 4, 3, 1, 0], roleDe: 'die Reederei-Inspektorin', roleEn: 'the line’s inspector' },
    ],
  },
  {
    id: 'wendelstein',
    nameDe: 'Berghütte Wendelstein',
    nameEn: 'Wendelstein Hut',
    whenDe: 'im Schneesturm',
    whenEn: 'in the blizzard',
    ground: 'snow',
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
      { key: 'S', floor: 'wood', de: 'Stube', en: 'Parlour', inDe: 'in der Stube', inEn: 'in the Parlour' },
      { key: 'T', floor: 'green', de: 'Schlafsaal', en: 'Dormitory', inDe: 'im Schlafsaal', inEn: 'in the Dormitory' },
      { key: 'K', floor: 'tile', de: 'Küche', en: 'Kitchen', inDe: 'in der Küche', inEn: 'in the Kitchen' },
      { key: 'L', floor: 'stone', de: 'Trockenraum', en: 'Drying room', inDe: 'im Trockenraum', inEn: 'in the Drying room' },
    ],
    objects: [
      { at: [1, 1], icon: 'fireplace', de: 'Kachelofen', en: 'tiled stove', nebenDe: 'neben dem Kachelofen', besideEn: 'beside the tiled stove' },
      { at: [0, 3, 0, 4], icon: 'bed', seat: 'bunk', de: 'Etagenbett', en: 'bunk', nebenDe: 'neben dem Etagenbett', besideEn: 'beside the bunk' },
      { at: [3, 5], icon: 'lamp', de: 'Sturmlaterne', en: 'storm lantern', nebenDe: 'neben der Sturmlaterne', besideEn: 'beside the storm lantern' },
      { at: [5, 1], icon: 'stove', de: 'Herd', en: 'range', nebenDe: 'neben dem Herd', besideEn: 'beside the range' },
      { at: [5, 4], icon: 'rail', de: 'Trockenstange', en: 'drying rail', nebenDe: 'neben der Trockenstange', besideEn: 'beside the drying rail' },
      { at: [2, 2], icon: 'table', de: 'Stammtisch', en: 'long table', nebenDe: 'neben dem Stammtisch', besideEn: 'beside the long table' },
    ],
    seats: { rug: [[0, 1], [1, 4], [5, 2]] },
    cast: [
      { name: 'Toni Brugger', face: [6, 0, 7, 6, 1], roleDe: 'der Hüttenwirt', roleEn: 'the hut warden' },
      { name: 'Gesa Lindt', face: [8, 7, 0, 5, 1], roleDe: 'die Bergführerin', roleEn: 'the mountain guide' },
      { name: 'Felix Amann', face: [0, 0, 3, 3, 0], roleDe: 'der Meteorologe', roleEn: 'the meteorologist' },
      { name: 'Judith Rapp', face: [4, 2, 10, 4, 2], roleDe: 'die Fotografin', roleEn: 'the photographer' },
      { name: 'Enzo Pedretti', face: [0, 0, 1, 3, 2], roleDe: 'der Skilehrer', roleEn: 'the ski instructor' },
      { name: 'Walburga Senn', face: [12, 6, 12, 4, 0], roleDe: 'die Wanderin', roleEn: 'the hiker' },
    ],
  },
  {
    id: 'sternwarte',
    nameDe: 'Sternwarte Hohenbruch',
    nameEn: 'Highmoor Observatory',
    whenDe: 'Neumond · 3.15 Uhr',
    whenEn: 'new moon · 3.15 a.m.',
    ground: 'hill',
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
      { key: 'K', floor: 'blue', de: 'Kuppel', en: 'Dome', inDe: 'in der Kuppel', inEn: 'in the Dome' },
      { key: 'W', floor: 'concrete', de: 'Werkstatt', en: 'Workshop', inDe: 'in der Werkstatt', inEn: 'in the Workshop' },
      { key: 'R', floor: 'parquet', de: 'Rechenraum', en: 'Computing room', inDe: 'im Rechenraum', inEn: 'in the Computing room' },
      { key: 'A', floor: 'green', de: 'Archiv', en: 'Plate archive', inDe: 'im Archiv', inEn: 'in the Plate archive' },
    ],
    objects: [
      { at: [0, 1], icon: 'telescope', de: 'Fernrohr', en: 'telescope', nebenDe: 'neben dem Fernrohr', besideEn: 'beside the telescope' },
      { at: [1, 4], icon: 'desk', de: 'Werkbank', en: 'workbench', nebenDe: 'neben der Werkbank', besideEn: 'beside the workbench' },
      { at: [3, 1], icon: 'clock', de: 'Pendeluhr', en: 'pendulum clock', nebenDe: 'neben der Pendeluhr', besideEn: 'beside the pendulum clock' },
      { at: [5, 2], icon: 'desk', de: 'Rechenpult', en: 'calculating desk', nebenDe: 'neben dem Rechenpult', besideEn: 'beside the calculating desk' },
      { at: [4, 4], icon: 'shelf', de: 'Plattenschrank', en: 'plate cabinet', nebenDe: 'neben dem Plattenschrank', besideEn: 'beside the plate cabinet' },
      { at: [2, 5], icon: 'ladder', de: 'Kuppelleiter', en: 'dome ladder', nebenDe: 'neben der Kuppelleiter', besideEn: 'beside the dome ladder' },
    ],
    seats: { cot: [[3, 4, 3, 5], [0, 2, 1, 2]], chair: [[0, 5], [4, 0]] },
    cast: [
      { name: 'Erik Lindqvist', face: [0, 1, 2, 1, 0], roleDe: 'der Observatoriumsleiter', roleEn: 'the head of the observatory' },
      { name: 'Hanne Schütt', face: [0, 6, 3, 3, 0], roleDe: 'die Astronomin', roleEn: 'the astronomer' },
      { name: 'Vikram Rao', face: [0, 2, 0, 5, 3], roleDe: 'der Doktorand', roleEn: 'the doctoral student' },
      { name: 'Selma Mohr', face: [0, 3, 12, 9, 1], roleDe: 'die Rechnerin', roleEn: 'the computer' },
      { name: 'Bodo Kranz', face: [5, 0, 6, 6, 1], roleDe: 'der Feinmechaniker', roleEn: 'the instrument maker' },
      { name: 'Luise Perl', face: [7, 4, 13, 5, 0], roleDe: 'die Nachtassistentin', roleEn: 'the night assistant' },
    ],
  },
  {
    id: 'grandhotel',
    nameDe: 'Grandhotel Silbersee',
    nameEn: 'Grand Hotel Silverlake',
    whenDe: 'Ballnacht · 2.10 Uhr',
    whenEn: 'night of the ball · 2.10 a.m.',
    ground: 'garden',
    n: 9,
    map: [
      'SSSSSEEEE',
      'SSSSSEEEE',
      'SSSSSEEEE',
      'OOFFFFCCC',
      'OOFFFFCCC',
      'OOOFFFCCC',
      'OOOWWPPPP',
      'OOOWWPPPP',
      'WWWWWPPPP',
    ],
    rooms: [
      { key: 'S', floor: 'parquet', de: 'Ballsaal', en: 'Ballroom', inDe: 'im Ballsaal', inEn: 'in the Ballroom' },
      { key: 'E', floor: 'red', de: 'Speisesaal', en: 'Dining hall', inDe: 'im Speisesaal', inEn: 'in the Dining hall' },
      { key: 'O', floor: 'stone', de: 'Orangerie', en: 'Orangery', inDe: 'in der Orangerie', inEn: 'in the Orangery' },
      { key: 'F', floor: 'checker', de: 'Foyer', en: 'Foyer', inDe: 'im Foyer', inEn: 'in the Foyer' },
      { key: 'C', floor: 'green', de: 'Spielsalon', en: 'Card room', inDe: 'im Spielsalon', inEn: 'in the Card room' },
      { key: 'W', floor: 'concrete', de: 'Wäscherei', en: 'Laundry', inDe: 'in der Wäscherei', inEn: 'in the Laundry' },
      { key: 'P', floor: 'pool', de: 'Hallenbad', en: 'Indoor pool', inDe: 'im Hallenbad', inEn: 'at the Indoor pool' },
    ],
    objects: [
      { at: [1, 1], icon: 'piano', de: 'Flügel', en: 'grand piano', nebenDe: 'neben dem Flügel', besideEn: 'beside the grand piano' },
      { at: [1, 6], icon: 'table', de: 'Festtafel', en: 'banquet table', nebenDe: 'neben der Festtafel', besideEn: 'beside the banquet table' },
      { at: [0, 8], icon: 'buffet', de: 'Buffet', en: 'buffet', nebenDe: 'neben dem Buffet', besideEn: 'beside the buffet' },
      { at: [4, 3], icon: 'reception', de: 'Rezeption', en: 'front desk', nebenDe: 'neben der Rezeption', besideEn: 'beside the front desk' },
      { at: [3, 5], icon: 'sofa', seat: 'sofa', de: 'Sofa', en: 'sofa', nebenDe: 'neben dem Sofa', besideEn: 'beside the sofa' },
      { at: [4, 7], icon: 'roulette', de: 'Roulettetisch', en: 'roulette table', nebenDe: 'neben dem Roulettetisch', besideEn: 'beside the roulette table' },
      { at: [3, 0], icon: 'aviary', de: 'Voliere', en: 'aviary', nebenDe: 'neben der Voliere', besideEn: 'beside the aviary' },
      { at: [6, 1], icon: 'plant', de: 'Palme', en: 'palm', nebenDe: 'neben der Palme', besideEn: 'beside the palm' },
      { at: [6, 4], icon: 'linen', de: 'Wäschewagen', en: 'linen cart', nebenDe: 'neben dem Wäschewagen', besideEn: 'beside the linen cart' },
      { at: [8, 2], icon: 'boiler', de: 'Waschkessel', en: 'copper boiler', nebenDe: 'neben dem Waschkessel', besideEn: 'beside the copper boiler' },
      { at: [7, 6], icon: 'lounger', seat: 'lounger', de: 'Liege', en: 'lounger', nebenDe: 'neben der Liege', besideEn: 'beside the lounger' },
    ],
    seats: { armchair: [[1, 4], [5, 6], [7, 0], [3, 4]], towel: [[6, 8], [8, 8]] },
    cast: [
      { name: 'Leopold Achenbach', face: [0, 1, 2, 1, 0], roleDe: 'der Hoteldirektor', roleEn: 'the hotel manager' },
      { name: 'Cosima Bellheim', face: [0, 5, 13, 9, 1], roleDe: 'die Sängerin', roleEn: 'the singer' },
      { name: 'Ruben Castell', face: [0, 0, 7, 2, 2], roleDe: 'der Croupier', roleEn: 'the croupier' },
      { name: 'Frida Holm', face: [0, 6, 3, 8, 0], roleDe: 'die Hausdame', roleEn: 'the housekeeper' },
      { name: 'Jakob Zander', face: [5, 0, 0, 6, 0], roleDe: 'der Page', roleEn: 'the bellboy' },
      { name: 'Adele Morlock', face: [11, 5, 12, 10, 0], roleDe: 'die Gräfin', roleEn: 'the countess' },
      { name: 'Matteo Salvi', face: [0, 2, 6, 4, 1], roleDe: 'der Küchenchef', roleEn: 'the head chef' },
      { name: 'Wanda Krol', face: [10, 3, 9, 5, 0], roleDe: 'die Bademeisterin', roleEn: 'the pool attendant' },
      { name: 'Oskar Nebel', face: [1, 0, 10, 0, 1], roleDe: 'der Gast aus Zimmer 112', roleEn: 'the guest in room 112' },
    ],
  },
  {
    id: 'bahnhof',
    nameDe: 'Bahnhof Kranichbrück',
    nameEn: 'Cranebridge Station',
    whenDe: 'vor dem letzten Zug',
    whenEn: 'before the last train',
    ground: 'rails',
    n: 9,
    map: [
      'GGGGGGGGG',
      'GGGGGGGGG',
      'SSHHHHRRR',
      'SSHHHHRRR',
      'SSHHHHRRR',
      'DDDHHHRRR',
      'DDDHHTTTT',
      'PPPPPTTTT',
      'PPPPPTTTT',
    ],
    rooms: [
      { key: 'G', floor: 'stone', outside: true, de: 'Bahnsteig', en: 'Platform', inDe: 'auf dem Bahnsteig', inEn: 'on the Platform' },
      { key: 'S', floor: 'concrete', de: 'Stellwerk', en: 'Signal box', inDe: 'im Stellwerk', inEn: 'in the Signal box' },
      { key: 'H', floor: 'checker', de: 'Schalterhalle', en: 'Ticket hall', inDe: 'in der Schalterhalle', inEn: 'in the Ticket hall' },
      { key: 'R', floor: 'red', de: 'Café', en: 'Café', inDe: 'im Café', inEn: 'in the Café' },
      { key: 'D', floor: 'green', de: 'Dienstraum', en: 'Staff room', inDe: 'im Dienstraum', inEn: 'in the Staff room' },
      { key: 'T', floor: 'wood', de: 'Wartesaal', en: 'Waiting room', inDe: 'im Wartesaal', inEn: 'in the Waiting room' },
      { key: 'P', floor: 'blue', de: 'Postamt', en: 'Post office', inDe: 'im Postamt', inEn: 'in the Post office' },
    ],
    objects: [
      { at: [1, 2], icon: 'luggage', de: 'Gepäckwagen', en: 'luggage cart', nebenDe: 'neben dem Gepäckwagen', besideEn: 'beside the luggage cart' },
      { at: [0, 6], icon: 'bench', seat: 'bench', de: 'Bank', en: 'bench', nebenDe: 'neben der Bank', besideEn: 'beside the bench' },
      { at: [3, 0], icon: 'levers', de: 'Hebelbank', en: 'lever frame', nebenDe: 'neben der Hebelbank', besideEn: 'beside the lever frame' },
      { at: [2, 3], icon: 'ticket', de: 'Schalter', en: 'ticket window', nebenDe: 'neben dem Schalter', besideEn: 'beside the ticket window' },
      { at: [4, 4], icon: 'clock', de: 'Bahnhofsuhr', en: 'station clock', nebenDe: 'neben der Bahnhofsuhr', besideEn: 'beside the station clock' },
      { at: [2, 8], icon: 'coffee', de: 'Kaffeemaschine', en: 'coffee machine', nebenDe: 'neben der Kaffeemaschine', besideEn: 'beside the coffee machine' },
      { at: [4, 6], icon: 'cake', de: 'Kuchenvitrine', en: 'cake counter', nebenDe: 'neben der Kuchenvitrine', besideEn: 'beside the cake counter' },
      { at: [6, 1], icon: 'locker', de: 'Spind', en: 'locker', nebenDe: 'neben dem Spind', besideEn: 'beside the locker' },
      { at: [6, 8], icon: 'oven', de: 'Kachelofen', en: 'tiled stove', nebenDe: 'neben dem Kachelofen', besideEn: 'beside the tiled stove' },
      { at: [8, 6], icon: 'trunk', de: 'Überseekoffer', en: 'steamer trunk', nebenDe: 'neben dem Überseekoffer', besideEn: 'beside the steamer trunk' },
      { at: [7, 1], icon: 'letterbox', de: 'Briefkasten', en: 'letterbox', nebenDe: 'neben dem Briefkasten', besideEn: 'beside the letterbox' },
    ],
    seats: { chair: [[2, 1], [4, 8], [7, 6], [5, 0]] },
    cast: [
      { name: 'Albert Kessler', face: [2, 0, 2, 0, 0], roleDe: 'der Bahnhofsvorsteher', roleEn: 'the stationmaster' },
      { name: 'Rosa Winter', face: [12, 6, 3, 6, 0], roleDe: 'die Zeitungsfrau', roleEn: 'the newspaper seller' },
      { name: 'Dimitri Sokol', face: [5, 0, 6, 6, 1], roleDe: 'der Lokführer', roleEn: 'the engine driver' },
      { name: 'Henny Bartsch', face: [2, 7, 0, 1, 0], roleDe: 'die Schaffnerin', roleEn: 'the conductor' },
      { name: 'Casimir Vogel', face: [3, 0, 10, 2, 0], roleDe: 'der Handelsreisende', roleEn: 'the travelling salesman' },
      { name: 'Marga Tewes', face: [0, 6, 13, 9, 1], roleDe: 'die Postbeamtin', roleEn: 'the postal clerk' },
      { name: 'Emil Jost', face: [0, 1, 1, 5, 1], roleDe: 'der Weichensteller', roleEn: 'the signalman' },
      { name: 'Nora Lindner', face: [0, 3, 14, 4, 2], roleDe: 'die Kellnerin', roleEn: 'the waitress' },
      { name: 'Pavel Duda', face: [4, 0, 12, 3, 2], roleDe: 'der Gepäckträger', roleEn: 'the porter' },
    ],
  },
];

/** Turn a scene from the table above into the form the solver and the page use. */
export function prepare(raw) {
  const n = raw.n;
  const room = [];
  // The rooms first, then what isn't ground (the island's sea and rocks): `rooms` stays what a statement can name.
  const rooms = raw.rooms.filter((x) => !x.closed);
  const areas = rooms.concat(raw.rooms.filter((x) => x.closed));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const key = raw.map[r][c];
      const index = areas.findIndex((x) => x.key === key);
      if (index < 0) throw new Error(`${raw.id}: no room for "${key}"`);
      room.push(index);
    }
  }
  const placed = (at) => {
    const cells = at.length > 2 ? [at[0] * n + at[1], at[2] * n + at[3]] : [at[0] * n + at[1]];
    return { cell: cells[0], cells, lies: cells.length < 2 ? null : at[0] === at[2] ? 'across' : 'down' };
  };
  const objects = raw.objects.map((o) => ({ ...o, ...placed(o.at) }));
  const seats = Object.entries(raw.seats).flatMap(([kind, all]) => all.map((at) => ({ kind, ...placed(at) })));
  // Everything somebody can be on: the seats, and the furniture that is one (a bunk, a bench).
  const sits = seats.concat(objects.filter((o) => o.seat).map((o) => ({ kind: o.seat, cell: o.cell, cells: o.cells, lies: o.lies })));
  return { ...raw, rooms, areas, room, objects, seats, sits };
}

/** The town's scenes, ready to use. */
export const scenes = SCENES.map(prepare);
/** The island's (season 2, shared/island.mjs). */
export const islandScenes = ISLAND.map(prepare);
const every = scenes.concat(islandScenes);
/** Where a scene is: 'town' or 'island'. */
export const seasonOf = (scene) => scene.season ?? 'town';
/** The large ones: more than a phone shows comfortably every day, so they're asked for, not dealt. */
export const isLarge = (scene) => scene.n > 8;
export const sceneById = (id) => every.find((s) => s.id === id);
/** A scene with these people in it: the island's crowd is dealt anew for every case. */
export const withCast = (scene, keys) => (keys ? { ...scene, cast: keys.map((key) => CROWD[key]) } : scene);
const cache = new WeakMap();
/** The scene of a case, with the people of that case. */
export function sceneOf(kase) {
  if (!cache.has(kase)) cache.set(kase, withCast(sceneById(kase.scene), kase.cast));
  return cache.get(kase);
}
/** What the building is called: on the map, over its cases, in the title. */
export const sceneName = (scene, lang) => (lang === 'de' ? scene.nameDe : scene.nameEn);
