<!--
  The floor plan. Floor.svelte draws the rooms and the walls; on top of it is one button per square.
  Everything on a square is sized by the square (`--c`), so the plan reads the same at any size. The column letters and row numbers sit outside the frame, so
  a statement like "in column C" can be read straight off it.
-->
<script lang="ts">
  import Face from './Face.svelte';
  import Floor from './Floor.svelte';
  import Glyph from './Glyph.svelte';
  import { askNotes, canNote, canStand, clashingNow, crossOut, endStroke, game, litCells, placeAt, liftFrom, startStroke, strokeTo, theCase, theScene, toggleNote } from '../lib/game.svelte';
  import { COLS, SEATS, isBlocked } from '../../shared/clues.mjs';
  import { isLarge, sceneName } from '../../shared/scenes.mjs';
  import type { Lang } from '../lib/i18n.svelte';

  let { lang, onName }: { lang: Lang; onName: (who: number) => void } = $props();

  const scene = $derived(theScene());
  const kase = $derived(theCase());
  const n = $derived(scene?.n ?? 7);
  const lit = $derived(litCells());
  /** Two in a row or a column: only shown once somebody asks for a check. */
  const clashing = $derived(game.checked ? clashingNow() : new Set<number>());
  /** The first two letters: they tell everybody in a building apart. */
  const short = (who: number) => scene?.cast[who].name.slice(0, 2) ?? '';

  type Thing = { icon: string; de: string; en: string; cell: number; lies: 'down' | 'across' | null };

  /** The furniture, by the square it stands on; a bed is on both of its squares and drawn from the first. */
  const objectAt = $derived.by(() => {
    const map = new Map<number, Thing>();
    for (const o of scene?.objects ?? []) if (!o.seat) for (const cell of o.cells) map.set(cell, o);
    return map;
  });

  /** Nobody can be there: furniture, the sea, a rock. */
  const blocked = (cell: number) => !scene || isBlocked(scene, cell);

  /** What somebody can be on, by its square: the seats, and the furniture that is one (a bunk, a bench). */
  const seatAt = $derived.by(() => {
    const map = new Map<number, Thing>();
    for (const s of scene?.seats ?? []) for (const cell of s.cells) map.set(cell, { ...SEATS[s.kind as keyof typeof SEATS], cell: s.cell, lies: s.lies });
    for (const o of scene?.objects ?? []) if (o.seat) for (const cell of o.cells) map.set(cell, o);
    return map;
  });

  /** The person on each square, if any. */
  const personAt = $derived.by(() => {
    const map = new Map<number, number>();
    game.at.forEach((cell, who) => {
      if (cell >= 0) map.set(cell, who);
    });
    return map;
  });

  /** A room's name goes in its top-left square, once. */
  const roomLabelAt = $derived.by(() => {
    const map = new Map<number, string>();
    if (!scene) return map;
    for (let r = 0; r < scene.rooms.length; r++) {
      for (let cell = 0; cell < n * n; cell++) {
        if (scene.room[cell] !== r) continue;
        map.set(cell, lang === 'de' ? scene.rooms[r].de : scene.rooms[r].en);
        break;
      }
    }
    return map;
  });

  function tap(cell: number) {
    if (game.naming) {
      const who = personAt.get(cell);
      if (who !== undefined) onName(who);
    } else if (game.notes) {
      if (game.picked !== null) toggleNote(cell, game.picked);
      else crossOut(cell);
    } else if (personAt.has(cell)) liftFrom(cell);
    else if (game.picked !== null) placeAt(cell);
    else askNotes(cell);
  }

  let board = $state<HTMLElement>();
  let drawing = false;
  /** When the last stroke ended. Not 0: that's when the page opened, and a tap right after it would be lost. */
  let lifted = -Infinity;

  /** The square under a finger; off the edge, the nearest one. */
  function squareAt(e: PointerEvent) {
    if (!board) return 0;
    const box = board.getBoundingClientRect();
    const line = (at: number, size: number) => Math.max(0, Math.min(n - 1, Math.floor((at / size) * n)));
    return line(e.clientY - box.top, box.height) * n + line(e.clientX - box.left, box.width);
  }

  /** With the pencil out, a finger draws: one square, or a line of them. */
  function down(e: PointerEvent) {
    if (!game.notes || !e.isPrimary || e.button !== 0) return;
    drawing = startStroke(squareAt(e));
    if (drawing) board?.setPointerCapture(e.pointerId);
  }

  function move(e: PointerEvent) {
    if (drawing && e.isPrimary) strokeTo(squareAt(e));
  }

  function up(e: PointerEvent) {
    if (!drawing || !e.isPrimary) return;
    drawing = false;
    lifted = e.timeStamp;
    endStroke();
  }

  /** The click at the end of a stroke has been drawn already; one from the keyboard hasn't. */
  function click(e: MouseEvent, cell: number) {
    if (e.detail > 0 && e.timeStamp - lifted < 400) return;
    tap(cell);
  }

  /** Does a tap on this square do anything right now? The pointer says so. */
  function acts(cell: number): boolean {
    if (game.closed || blocked(cell)) return false;
    const who = personAt.get(cell);
    if (who !== undefined) return !game.notes && (game.naming || !game.hidden ? who !== kase?.victim : true);
    if (game.naming) return false;
    return game.notes || game.picked === null ? canNote(cell) : canStand(cell, game.picked);
  }

  /** What a screen reader hears for one square. */
  function label(cell: number): string {
    const where = `${COLS[cell % n]}${Math.floor(cell / n) + 1}`;
    const room = scene ? (lang === 'de' ? scene.areas[scene.room[cell]].de : scene.areas[scene.room[cell]].en) : '';
    const object = objectAt.get(cell) ?? seatAt.get(cell);
    const who = personAt.get(cell);
    const parts = [where, room];
    if (object) parts.push(lang === 'de' ? object.de : object.en);
    if (who !== undefined && scene) parts.push(scene.cast[who].name);
    return parts.join(', ');
  }
</script>

{#if scene && kase}
  <div class={['wrap', { drawing: game.notes, naming: game.naming, large: isLarge(scene) }]} style="--n: {n}">
    <div class="cols lettered" aria-hidden="true">
      {#each { length: n } as _, c (c)}<span>{COLS[c]}</span>{/each}
    </div>
    <div class="rows mono" aria-hidden="true">
      {#each { length: n } as _, r (r)}<span>{r + 1}</span>{/each}
    </div>
    <!-- svelte-ignore a11y_interactive_supports_focus -- the squares take the focus; this only follows a finger across them -->
    <div
      class="board"
      role="grid"
      aria-label={sceneName(scene, lang)}
      bind:this={board}
      onpointerdown={down}
      onpointermove={move}
      onpointerup={up}
      onpointercancel={up}
    >
      <Floor {scene} />
      {#each { length: n } as _, r (r)}
        <div class="row" role="row">
          {#each { length: n } as _, c (c)}
            {@const cell = r * n + c}
            {@const object = objectAt.get(cell)}
            {@const seat = seatAt.get(cell)}
            {@const who = personAt.get(cell)}
            {@const mark = game.marks[cell]}
            {@const noted = (game.who[cell] ?? []).filter((p) => game.at[p] < 0)}
            {@const free = game.picked !== null && !blocked(cell) && canStand(cell, game.picked)}
            <button
              class={[
                'cell',
                {
                  lit: lit.has(cell) && !object,
                  // With the help on, the lit squares say it; the ticks are for playing without.
                  free: free && !game.notes && game.help === 'rules',
                  mine: (game.picked !== null && game.at[game.picked] === cell) || game.asking === cell,
                  acts: acts(cell),
                  found: who === kase.victim,
                },
              ]}
              role="gridcell"
              aria-label={label(cell)}
              onclick={(e) => click(e, cell)}
            >
              {#if roomLabelAt.has(cell)}
                <span class="room lettered">{roomLabelAt.get(cell)}</span>
              {/if}
              {#if seat?.cell === cell}<span class={['seat', seat.lies]}><Glyph name={seat.icon} lies={seat.lies} size={26} title={lang === 'de' ? seat.de : seat.en} /></span>{/if}
              {#if object}
                {#if object.cell === cell}<span class={['obj', object.lies]}><Glyph name={object.icon} lies={object.lies} size={26} title={lang === 'de' ? object.de : object.en} /></span>{/if}
              {:else if who !== undefined}
                <span class={['tok', { victim: who === kase.victim, killer: game.closed && who === kase.killer, clash: clashing.has(who) }]}>
                  <span class="ph"><Face face={scene.cast[who].face} victim={who === kase.victim} /></span>
                  <span class="nm lettered">{scene.cast[who].name.split(' ')[0]}</span>
                </span>
              {:else if noted.length}
                <span class={['names', { many: noted.length > 4 }]} aria-hidden="true">
                  {#each noted as p (p)}<i class={{ now: game.picked === p }}>{short(p)}</i>{/each}
                </span>
              {:else if mark === 'out'}
                <span class="mark out" aria-hidden="true">✕</span>
              {:else if mark === 'maybe'}
                <span class="mark maybe" aria-hidden="true"></span>
              {/if}
            </button>
          {/each}
        </div>
      {/each}
    </div>
  </div>
{/if}

<style>
  /* The building's own edge (terrace, deck, porch), wide enough to carry the letters and numbers. */
  .wrap {
    --rim: clamp(19px, 4.6cqi, 42px);
    display: grid;
    grid-template-columns: var(--rim) minmax(0, 1fr);
    grid-template-rows: var(--rim) auto;
    padding: 0 clamp(7px, 1.6cqi, 14px) clamp(7px, 1.6cqi, 14px) 0;
    background: var(--paper);
    border: 1.3px solid var(--ink);
    border-radius: 3px;
    box-shadow: 0 5px 14px -5px rgb(25 29 34 / 0.4);
  }

  /* The next tap on somebody names them. */
  .wrap.naming {
    border-color: var(--red);
    box-shadow:
      0 0 0 2px var(--red),
      0 5px 14px -5px rgb(25 29 34 / 0.4);
  }

  .naming .tok:not(.victim) .ph {
    box-shadow: 0 0 0 max(2.5px, calc(var(--c) * 0.05)) var(--red);
  }

  /* The pencil is out: taps draw now, they don't place. The whole rim says so, and the field with the
     pencil and the picked card (People.svelte) are the same blue. */
  .wrap.drawing {
    background: var(--blue);
    border-color: var(--blue);
    box-shadow:
      0 0 0 2px var(--blue),
      0 5px 14px -5px rgb(25 29 34 / 0.4);
  }

  .drawing :is(.cols, .rows) {
    color: #fff;
  }

  /* A stroke is the pencil's, not the page's. */
  .drawing .board {
    touch-action: none;
  }

  .drawing .cell {
    touch-action: none;
  }

  .drawing .cell.acts {
    cursor: crosshair;
  }

  .cols,
  .rows {
    display: grid;
    align-items: center;
    justify-items: center;
    font-size: clamp(10px, 2.2cqi, 16px);
    line-height: 1;
    color: var(--ink-2);
  }

  /* Clear of the outer wall, which stands half outside the squares. */
  .cols {
    padding-bottom: calc(var(--rim) * 0.26);
    grid-column: 2;
    grid-row: 1;
    grid-template-columns: repeat(var(--n), 1fr);
  }

  .rows {
    padding-right: calc(var(--rim) * 0.26);
    grid-column: 1;
    grid-row: 2;
    grid-template-rows: repeat(var(--n), 1fr);
  }

  /* For screen readers; the squares sit in the board's own grid. */
  .row {
    display: contents;
  }

  .board {
    grid-column: 2;
    grid-row: 2;
    container-type: inline-size;
    position: relative;
    aspect-ratio: 1;
    display: grid;
    grid-template-columns: repeat(var(--n), 1fr);
    grid-template-rows: repeat(var(--n), 1fr);
  }

  .cell {
    --c: calc(100cqi / var(--n));
    appearance: none;
    background: transparent;
    border: 0;
    padding: 0;
    position: relative;
    display: grid;
    place-items: center;
    min-width: 0;
    min-height: 0;
    color: inherit;
    font: inherit;
    cursor: default;
    -webkit-tap-highlight-color: transparent;
  }

  /* A lamp switched on over the square: it has to show on wood as well as on tiles. */
  .cell.lit::after {
    content: '';
    position: absolute;
    inset: 7%;
    border-radius: 3px;
    background: rgb(255 215 72 / 0.72);
    box-shadow: 0 0 0 1.5px rgb(166 112 0 / 0.75);
    animation: lamp 180ms ease-out backwards;
  }

  @keyframes lamp {
    from {
      opacity: 0;
      transform: scale(0.7);
    }
  }

  @media (hover: hover) {
    .cell.lit:hover::after {
      background: rgb(255 205 40 / 0.95);
    }
  }

  /* No help: only what the rows, the columns and the furniture leave free, ticked in pencil. */
  .cell.free::after {
    content: '';
    position: absolute;
    inset: 9%;
    border: 1.5px dashed color-mix(in oklab, var(--blue) 62%, transparent);
    border-radius: 3px;
  }

  .cell.acts {
    cursor: pointer;
  }

  /* Where the body lay is taped off. */
  .cell.found::before {
    content: '';
    position: absolute;
    inset: 8.5%;
    border: max(3px, calc(var(--c) * 0.055)) solid var(--red);
    border-image: repeating-linear-gradient(45deg, var(--red) 0 6px, #fff 6px 12px) 4;
  }

  /* A name written on the floor, on a scrap of the paper it's drawn on. */
  .room {
    position: absolute;
    top: calc(var(--c) * 0.075);
    left: calc(var(--c) * 0.075);
    padding: 0 calc(var(--c) * 0.05);
    font-size: clamp(6px, calc(var(--c) * 0.15), 14px);
    font-variation-settings: 'wdth' 76;
    letter-spacing: 0.03em;
    color: var(--ink);
    background: rgb(251 249 244 / 0.86);
    border-radius: 1.5px;
    line-height: 1.3;
    pointer-events: none;
    white-space: nowrap;
    z-index: 2;
  }

  /* Lies on the floor under whoever is on it, and larger than the furniture, so it still shows round a face. */
  .seat {
    position: absolute;
    inset: 5%;
    display: grid;
    pointer-events: none;
  }

  .seat :global(svg) {
    width: 100%;
    height: 100%;
  }

  .obj {
    width: 72%;
    display: grid;
    filter: drop-shadow(1px 2px 1px rgb(25 29 34 / 0.28));
  }

  .obj :global(svg) {
    width: 100%;
    height: auto;
  }

  /* A bed runs on over the next square. */
  .seat.down {
    bottom: -95%;
  }

  .seat.across {
    right: -95%;
  }

  .obj.down,
  .obj.across {
    position: absolute;
    inset: 9%;
    width: auto;
    pointer-events: none;
  }

  .obj.down {
    bottom: -91%;
  }

  .obj.across {
    right: -91%;
  }

  /* Somebody on the plan: the face, and the name under it, because two hats look alike at this size. */
  .tok {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: grid;
    justify-items: center;
    align-content: center;
    padding-top: calc(var(--c) * 0.05);
    animation: land 220ms cubic-bezier(0.2, 1.4, 0.5, 1) backwards;
  }

  .ph {
    width: 64%;
    aspect-ratio: 1;
    border-radius: 50%;
    filter: drop-shadow(1px 2px 2px rgb(25 29 34 / 0.35));
  }

  /* The room's name keeps its corner; whoever stands there moves down a little for it. */
  .cell:has(.room) .tok {
    align-content: end;
    padding: 0 0 calc(var(--c) * 0.07);
  }

  .cell:has(.room) .ph {
    width: 56%;
  }

  .nm {
    max-width: 98%;
    margin-top: calc(var(--c) * -0.035);
    padding: 0 calc(var(--c) * 0.05);
    font-size: clamp(7.2px, calc(var(--c) * 0.155), 15px);
    line-height: 1.25;
    font-variation-settings: 'wdth' 74;
    letter-spacing: 0.01em;
    overflow: hidden;
    background: var(--sheet);
    border-radius: 2px;
    z-index: 1;
  }

  .tok.victim .nm,
  .tok.killer .nm {
    background: var(--red);
    color: #fff;
  }

  .tok.clash .ph {
    box-shadow: 0 0 0 max(3px, calc(var(--c) * 0.055)) var(--red);
  }

  .tok.killer .ph {
    box-shadow: 0 0 0 max(4px, calc(var(--c) * 0.07)) var(--red);
  }

  /* Nine squares across a phone leave no room for a name: the face alone, larger. The cards name it. */
  @container (max-width: 378px) {
    .large .nm {
      display: none;
    }

    .large .ph {
      width: 80%;
    }

    .large .cell:has(.room) .ph {
      width: 72%;
    }

    /* The tape round the victim has to show. */
    .large .tok.victim .ph {
      width: 64%;
    }
  }

  .cell.mine {
    outline: 2.5px solid var(--ink);
    outline-offset: -4px;
  }

  @keyframes land {
    from {
      opacity: 0;
      transform: translateY(-9px) scale(1.15);
    }
  }

  /* Who could have stood here, in pencil on a scrap of paper: up to four in two columns, then three. */
  .names {
    display: grid;
    grid-template-columns: repeat(2, auto);
    gap: 0 calc(var(--c) * 0.07);
    position: relative;
    z-index: 1;
    max-width: 92%;
    padding: calc(var(--c) * 0.03) calc(var(--c) * 0.07);
    border-radius: 3px;
    background: rgb(251 249 244 / 0.86);
    font-size: calc(var(--c) * 0.27);
    font-weight: 600;
    line-height: 1.16;
    color: var(--blue);
    pointer-events: none;
    animation: lamp 140ms ease-out backwards;
  }

  .names i {
    font-style: normal;
    font-family: 'Archivo', var(--ewo-sans);
    font-variation-settings: 'wdth' 76;
  }

  .names i:only-child {
    grid-column: 1 / -1;
  }

  .names.many {
    grid-template-columns: repeat(3, auto);
    font-size: calc(var(--c) * 0.23);
    gap: 0 calc(var(--c) * 0.04);
  }

  .names .now {
    color: #fff;
    background: var(--blue);
    border-radius: 2px;
    box-shadow: 0 0 0 1px var(--blue);
  }

  .cell:has(.room) .names {
    align-self: end;
    margin-bottom: 7%;
  }

  /* A pencil mark, in a ring of paper so no floor swallows it. */
  .mark {
    position: relative;
    z-index: 1;
    width: 46%;
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: rgb(251 249 244 / 0.8);
    font-size: calc(var(--c) * 0.38);
    font-weight: 600;
    line-height: 1;
    pointer-events: none;
    animation: lamp 120ms ease-out backwards;
  }

  .mark.out {
    color: var(--red);
  }

  .mark.maybe::before {
    content: '';
    width: 38%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--blue);
  }
</style>
