// Season 2: Santa Limonia, a holiday island for package tourists (the user, 2026-12-28; plans/taeterle.md in
// the workspace). Its buildings are scenes like the town's (shared/scenes.mjs says what a scene is), with
// three things of their own:
//
// - The people. The island has one crowd, and every case mixes nine, eight, seven or six of them anew (`cast`
//   in the case, by their keys here); `regulars` belong to the place and are always among them.
// - Squares that aren't ground (`closed`): the sea and the rocks, written in the map like a room.
// - What's said about everybody at once (`rules` in a case, RULES in clues.mjs), on about half the cases.

/** @type {Record<string, {name:string, face:number[], roleDe:string, roleEn:string}>} Everybody's first two letters are their own: a pencilled note is no longer than that. */
export const CROWD = {
  anneliese: { name: 'Anneliese Kopp', face: [11, 6, 3, 8, 0], roleDe: 'die Stammgästin seit 1987', roleEn: 'a regular since 1987' },
  bernd: { name: 'Bernd Hollmann', face: [0, 1, 6, 6, 1], roleDe: 'der Frühaufsteher', roleEn: 'the early riser' },
  carlotta: { name: 'Carlotta Fini', face: [0, 4, 1, 9, 2], roleDe: 'die Reiseleiterin', roleEn: 'the tour guide' },
  dieter: { name: 'Dieter Blum', face: [5, 0, 3, 6, 1], roleDe: 'der Preisvergleicher', roleEn: 'the bargain hunter' },
  elke: { name: 'Elke Blum', face: [11, 3, 14, 6, 1], roleDe: 'die Kreuzworträtslerin', roleEn: 'the crossword solver' },
  fabio: { name: 'Fabio Conti', face: [0, 5, 11, 6, 2], roleDe: 'der Animateur', roleEn: 'the entertainer' },
  gisela: { name: 'Gisela Rapp', face: [12, 6, 1, 8, 0], roleDe: 'die Postkartenschreiberin', roleEn: 'the postcard writer' },
  hannes: { name: 'Hannes Voss', face: [0, 0, 7, 5, 0], roleDe: 'der Camper', roleEn: 'the camper' },
  ingrid: { name: 'Ingrid Dahl', face: [0, 3, 13, 3, 0], roleDe: 'die Krimileserin', roleEn: 'the crime novel reader' },
  jonas: { name: 'Jonas Prill', face: [5, 2, 0, 5, 0], roleDe: 'der Abiturient', roleEn: 'the school leaver' },
  kemal: { name: 'Kemal Aydin', face: [0, 0, 6, 1, 3], roleDe: 'der Hochzeitsreisende', roleEn: 'the honeymooner' },
  lucia: { name: 'Lucia Marin', face: [0, 7, 14, 9, 3], roleDe: 'die Hochzeitsreisende', roleEn: 'the other honeymooner' },
  manfred: { name: 'Manfred Stolz', face: [11, 0, 6, 6, 1], roleDe: 'der mit dem Sonnenbrand', roleEn: 'the one with the sunburn' },
  nuria: { name: 'Nuria Costa', face: [0, 7, 1, 7, 3], roleDe: 'die Rettungsschwimmerin', roleEn: 'the lifeguard' },
  ole: { name: 'Ole Petersen', face: [8, 0, 7, 3, 0], roleDe: 'der Segler', roleEn: 'the sailor' },
  petra: { name: 'Petra Lindemann', face: [0, 6, 14, 6, 1], roleDe: 'die Kofferverliererin', roleEn: 'the one who lost a suitcase' },
  quirin: { name: 'Quirin Huber', face: [6, 0, 6, 2, 1], roleDe: 'der Vogelbeobachter', roleEn: 'the birdwatcher' },
  ramona: { name: 'Ramona Bell', face: [0, 5, 1, 10, 2], roleDe: 'die Schlagersängerin', roleEn: 'the pop singer' },
  salvatore: { name: 'Salvatore Greco', face: [4, 0, 1, 6, 2], roleDe: 'der Liegenverleiher', roleEn: 'the lounger man' },
  tilda: { name: 'Tilda Frey', face: [10, 3, 11, 4, 0], roleDe: 'die Malerin', roleEn: 'the painter' },
  uwe: { name: 'Uwe Kranz', face: [0, 1, 1, 6, 1], roleDe: 'der Grillmeister', roleEn: 'the barbecue king' },
  viola: { name: 'Viola Sommer', face: [0, 2, 14, 8, 4], roleDe: 'die Yogalehrerin', roleEn: 'the yoga teacher' },
  wilma: { name: 'Wilma Ott', face: [2, 6, 3, 0, 0], roleDe: 'die Muschelsammlerin', roleEn: 'the shell collector' },
  xenia: { name: 'Xenia Pappas', face: [0, 4, 13, 9, 3], roleDe: 'die Wirtin', roleEn: 'the landlady' },
  yusuf: { name: 'Yusuf Demir', face: [5, 0, 1, 5, 3], roleDe: 'der Tauchlehrer', roleEn: 'the diving instructor' },
  zora: { name: 'Zora Milic', face: [12, 4, 14, 4, 2], roleDe: 'die Reisebloggerin', roleEn: 'the travel blogger' },
  bruno: { name: 'Bruno Walser', face: [4, 0, 7, 4, 0], roleDe: 'der Busfahrer', roleEn: 'the coach driver' },
  krista: { name: 'Krista Nowak', face: [10, 5, 1, 9, 1], roleDe: 'die Minigolfmeisterin', roleEn: 'the mini golf champion' },
  moritz: { name: 'Moritz Engel', face: [0, 2, 3, 5, 1], roleDe: 'der Drachenflieger', roleEn: 'the kite flyer' },
  rosalie: { name: 'Rosalie Brandt', face: [11, 2, 13, 8, 4], roleDe: 'die Eisverkäuferin', roleEn: 'the ice cream seller' },
};

/** @type {{id:string,season:string,nameDe:string,nameEn:string,whenDe:string,whenEn:string,ground:string,n:number,map:string[],rooms:any[],objects:any[],seats:Record<string,number[][]>,regulars:string[],cast:any[]}[]} */
export const ISLAND = [
  {
    id: 'strand',
    season: 'island',
    nameDe: 'Strand Cala Dorada',
    nameEn: 'Cala Dorada Beach',
    whenDe: 'an der Bucht · zur Siesta',
    whenEn: 'on the bay · at siesta time',
    ground: 'sand',
    n: 8,
    map: [
      'PPPPPUUU',
      'PBBBPUUU',
      'SBBBSSUV',
      'SBBSSSVV',
      'SSSSSVVV',
      'SSTSSSVV',
      '~~TTSSS^',
      '~~~TTSS~',
    ],
    rooms: [
      { key: 'P', floor: 'stone', outside: true, de: 'Promenade', en: 'Promenade', inDe: 'auf der Promenade', inEn: 'on the Promenade' },
      { key: 'B', floor: 'red', de: 'Strandbar', en: 'Beach bar', inDe: 'in der Strandbar', inEn: 'in the Beach bar' },
      { key: 'U', floor: 'tile', de: 'Umkleide', en: 'Changing room', inDe: 'in der Umkleide', inEn: 'in the Changing room' },
      { key: 'V', floor: 'concrete', de: 'Bootsverleih', en: 'Boat hire', inDe: 'im Bootsverleih', inEn: 'at the Boat hire' },
      { key: 'S', floor: 'sand', outside: true, de: 'Strand', en: 'Beach', inDe: 'am Strand', inEn: 'on the Beach' },
      { key: 'T', floor: 'wood', outside: true, de: 'Steg', en: 'Jetty', inDe: 'auf dem Steg', inEn: 'on the Jetty' },
      { key: '~', closed: true, floor: 'sea', outside: true, de: 'Meer', en: 'sea' },
      { key: '^', closed: true, floor: 'rocks', outside: true, de: 'Felsen', en: 'rocks' },
    ],
    objects: [
      { at: [0, 1], icon: 'plant', de: 'Palme', en: 'palm', nebenDe: 'neben der Palme', besideEn: 'beside the palm' },
      { at: [0, 4], icon: 'postcards', de: 'Postkartenständer', en: 'postcard stand', nebenDe: 'neben dem Postkartenständer', besideEn: 'beside the postcard stand' },
      { at: [1, 2], icon: 'bar', de: 'Tresen', en: 'bar counter', nebenDe: 'neben dem Tresen', besideEn: 'beside the bar counter' },
      { at: [2, 1], icon: 'ice', de: 'Eistruhe', en: 'ice cream freezer', nebenDe: 'neben der Eistruhe', besideEn: 'beside the ice cream freezer' },
      { at: [0, 7], icon: 'shower', de: 'Dusche', en: 'shower', nebenDe: 'neben der Dusche', besideEn: 'beside the shower' },
      { at: [1, 5], icon: 'locker', de: 'Spind', en: 'locker', nebenDe: 'neben dem Spind', besideEn: 'beside the locker' },
      { at: [3, 7], icon: 'pedalo', de: 'Tretboot', en: 'pedal boat', nebenDe: 'neben dem Tretboot', besideEn: 'beside the pedal boat' },
      { at: [4, 6], icon: 'surf', de: 'Surfbrettern', en: 'surfboards', nebenDe: 'neben den Surfbrettern', besideEn: 'beside the surfboards' },
      { at: [4, 2], icon: 'tower', de: 'Wachturm', en: 'lifeguard tower', nebenDe: 'neben dem Wachturm', besideEn: 'beside the lifeguard tower' },
      { at: [3, 4], icon: 'parasol', de: 'Sonnenschirm', en: 'parasol', nebenDe: 'neben dem Sonnenschirm', besideEn: 'beside the parasol' },
      { at: [5, 4], icon: 'castle', de: 'Sandburg', en: 'sandcastle', nebenDe: 'neben der Sandburg', besideEn: 'beside the sandcastle' },
    ],
    seats: {
      lounger: [[3, 0], [6, 5], [7, 4]],
      towel: [[4, 4], [5, 0], [7, 6]],
      chair: [[2, 3], [3, 1]],
      coil: [[6, 3], [7, 3]],
    },
    regulars: ['nuria', 'salvatore'],
    cast: [],
  },
];
