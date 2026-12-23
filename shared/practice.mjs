// The small case the guide plays through (src/components/Guide.svelte): four people, four rooms' worth
// of squares, three statements, and it really solves (tests/practice.test.mjs). Not on the shelf.

import { prepare, sceneById } from './scenes.mjs';

const { cast } = sceneById('mirabeau');
const from = (name) => cast.find((person) => person.name.startsWith(name));

export const practice = prepare({
  id: 'practice',
  n: 4,
  map: ['KKSS', 'KKSS', 'GGSS', 'GGGG'],
  rooms: [
    { key: 'K', floor: 'tile', de: 'Küche', en: 'Kitchen', inDe: 'in der Küche', inEn: 'in the Kitchen' },
    { key: 'S', floor: 'parquet', de: 'Salon', en: 'Parlour', inDe: 'im Salon', inEn: 'in the Parlour' },
    { key: 'G', floor: 'grass', outside: true, de: 'Garten', en: 'Garden', inDe: 'im Garten', inEn: 'in the Garden' },
  ],
  objects: [
    { at: [1, 0], icon: 'stove', de: 'Herd', en: 'stove', nebenDe: 'neben dem Herd', besideEn: 'beside the stove' },
    { at: [3, 3], icon: 'plant', de: 'Palme', en: 'palm', nebenDe: 'neben der Palme', besideEn: 'beside the palm' },
  ],
  seats: { armchair: [[0, 2], [2, 2]] },
  cast: [from('Pierre'), from('Nadia'), from('Costa'), from('Delphine')],
});

/** Pierre lies in the parlour, D2; Nadia A1, Costa C3 in the armchair, Delphine B4. */
export const practiceCase = {
  victim: 0,
  killer: 2,
  solution: [7, 0, 10, 13],
  clues: [
    { kind: 'beside', who: 1, obj: 0 },
    { kind: 'on', who: 2, seat: 'armchair' },
  ],
};
