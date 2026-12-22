<!--
  The floor plan. One square per cell, walls where the room changes and a dotted hairline where it
  doesn't — the way a plan is drawn. The column letters and row numbers sit outside the frame, so
  a statement like "in column C" can be read straight off it.
-->
<script lang="ts">
  import Face from './Face.svelte';
  import Glyph from './Glyph.svelte';
  import { canStand, cycleMark, game, litCells, placeAt, liftFrom, theCase, theScene } from '../lib/game.svelte';
  import { COLS } from '../../shared/clues.mjs';
  import type { Lang } from '../lib/i18n.svelte';

  let { lang }: { lang: Lang } = $props();

  const scene = $derived(theScene());
  const kase = $derived(theCase());
  const n = $derived(scene?.n ?? 7);
  const lit = $derived(litCells());

  /** The furniture, by the square it stands on. */
  const objectAt = $derived.by(() => {
    const map = new Map<number, { icon: string; de: string; en: string }>();
    for (const o of scene?.objects ?? []) map.set(o.cell, o);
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

  // A wall inside the plan only; the frame around it draws the outside edge.
  const wallRight = (cell: number) =>
    !!scene && cell % n !== n - 1 && scene.room[cell] !== scene.room[cell + 1];
  const wallBottom = (cell: number) =>
    !!scene && cell < n * (n - 1) && scene.room[cell] !== scene.room[cell + n];

  function tap(cell: number) {
    if (game.notes) {
      cycleMark(cell);
      return;
    }
    if (personAt.has(cell)) {
      liftFrom(cell);
      return;
    }
    if (game.picked !== null) placeAt(cell);
  }

  /** What a screen reader hears for one square. */
  function label(cell: number): string {
    const where = `${COLS[cell % n]}${Math.floor(cell / n) + 1}`;
    const room = scene ? (lang === 'de' ? scene.rooms[scene.room[cell]].de : scene.rooms[scene.room[cell]].en) : '';
    const object = objectAt.get(cell);
    const who = personAt.get(cell);
    const parts = [where, room];
    if (object) parts.push(lang === 'de' ? object.de : object.en);
    if (who !== undefined && scene) parts.push(scene.cast[who].name);
    return parts.join(', ');
  }
</script>

{#if scene && kase}
  <div class="wrap" style="--n: {n}">
    <div class="cols lettered" aria-hidden="true">
      {#each { length: n } as _, c (c)}<span>{COLS[c]}</span>{/each}
    </div>
    <div class="rows mono" aria-hidden="true">
      {#each { length: n } as _, r (r)}<span>{r + 1}</span>{/each}
    </div>
    <div class="board" role="grid" aria-label={scene.name}>
      {#each { length: n * n } as _, cell (cell)}
        {@const object = objectAt.get(cell)}
        {@const who = personAt.get(cell)}
        {@const mark = game.marks[cell]}
        {@const free = game.picked !== null && !object && canStand(cell, game.picked)}
        <button
          class={[
            'cell',
            {
              'wall-r': wallRight(cell),
              'wall-b': wallBottom(cell),
              'edge-r': cell % n === n - 1,
              'edge-b': cell >= n * (n - 1),
              lit: lit.has(cell) && !object,
              // With the help on, the lit squares say it; the ticks are for playing without.
              free: free && !game.notes && !game.assist,
              mine: game.picked !== null && game.at[game.picked] === cell,
              furniture: !!object,
            },
          ]}
          role="gridcell"
          aria-label={label(cell)}
          onclick={() => tap(cell)}
        >
          {#if roomLabelAt.has(cell)}
            <span class="room lettered">{roomLabelAt.get(cell)}</span>
          {/if}
          {#if object}
            <span class="obj"><Glyph name={object.icon} size={26} title={lang === 'de' ? object.de : object.en} /></span>
          {:else if who !== undefined}
            <span class={['tok', { victim: who === kase.victim, killer: game.closed && who === kase.killer }]}>
              <span class="ph"><Face face={scene.cast[who].face} victim={who === kase.victim} /></span>
              <span class="nm lettered">{scene.cast[who].name.split(' ')[0]}</span>
            </span>
          {:else if mark === 'out'}
            <span class="mark out" aria-hidden="true">✕</span>
          {:else if mark === 'maybe'}
            <span class="mark maybe" aria-hidden="true">•</span>
          {/if}
        </button>
      {/each}
    </div>
  </div>
{/if}

<style>
  .wrap {
    display: grid;
    grid-template-columns: 15px 1fr;
    grid-template-rows: 13px 1fr;
    gap: 2px;
  }

  .cols {
    grid-column: 2;
    grid-row: 1;
    display: grid;
    grid-template-columns: repeat(var(--n), 1fr);
    font-size: 9.5px;
    color: var(--ink-3);
    text-align: center;
  }

  .rows {
    grid-column: 1;
    grid-row: 2;
    display: grid;
    grid-template-rows: repeat(var(--n), 1fr);
    font-size: 9.5px;
    color: var(--ink-3);
    align-items: center;
    justify-items: center;
  }

  .board {
    grid-column: 2;
    grid-row: 2;
    aspect-ratio: 1;
    display: grid;
    grid-template-columns: repeat(var(--n), 1fr);
    grid-template-rows: repeat(var(--n), 1fr);
    border: 1.6px solid var(--ink);
    background: var(--sheet);
    /* A room's name may run past the square it starts in, but never past the frame. */
    overflow: hidden;
  }

  .cell {
    appearance: none;
    background: transparent;
    border: 0;
    border-right: 0.5px dotted var(--line);
    border-bottom: 0.5px dotted var(--line);
    padding: 0;
    position: relative;
    display: grid;
    place-items: center;
    color: inherit;
    font: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  /* The outer frame already draws the edge, so the last cell in a row or column adds none. */
  .cell.edge-r {
    border-right: 0;
  }

  .cell.edge-b {
    border-bottom: 0;
  }

  .cell.wall-r {
    border-right: 1.6px solid var(--ink);
  }

  .cell.wall-b {
    border-bottom: 1.6px solid var(--ink);
  }

  .cell.lit {
    background: #f0dfae;
  }

  /* No help: only what the rows, the columns and the furniture leave free, ticked in pencil. */
  .cell.free::after {
    content: '';
    position: absolute;
    inset: 3px;
    border: 1px dashed color-mix(in oklab, var(--blue) 34%, transparent);
    border-radius: 2px;
  }

  .cell.furniture {
    cursor: default;
  }

  .room {
    position: absolute;
    top: 2px;
    left: 3px;
    font-size: 7.5px;
    font-variation-settings: 'wdth' 78;
    letter-spacing: 0.05em;
    color: var(--ink-2);
    text-align: left;
    line-height: 1.1;
    pointer-events: none;
    white-space: nowrap;
    z-index: 1;
    /* A halo in the sheet's colour, so a pencil tick under the name doesn't strike it through. */
    text-shadow:
      0 0 2px var(--sheet),
      0 0 2px var(--sheet),
      0 0 1px var(--sheet);
  }

  .obj {
    color: var(--ink-2);
    opacity: 0.75;
    width: 54%;
    display: grid;
  }

  .obj :global(svg) {
    width: 100%;
    height: auto;
  }

  /* Somebody on the plan: the face, and the name under it, because two hats look alike at this size. */
  .tok {
    position: absolute;
    inset: 0;
    display: grid;
    justify-items: center;
    align-content: end;
    padding-bottom: 1px;
    animation: land 200ms cubic-bezier(0.2, 1.4, 0.5, 1) backwards;
  }

  .ph {
    width: 64%;
    aspect-ratio: 1;
  }

  .nm {
    max-width: 100%;
    margin-top: 1px;
    font-size: 8px;
    line-height: 1.15;
    font-variation-settings: 'wdth' 74;
    letter-spacing: 0.02em;
    overflow: hidden;
  }

  .tok.victim .nm,
  .tok.killer .nm {
    color: var(--red);
  }

  .tok.killer .ph {
    border-radius: 50%;
    box-shadow: 0 0 0 4px var(--red);
  }

  .cell.mine {
    outline: 2px solid var(--ink);
    outline-offset: -2px;
  }

  @keyframes land {
    from {
      opacity: 0;
      transform: translateY(-9px) scale(1.15);
    }
  }

  .mark {
    font-size: 15px;
    line-height: 1;
    pointer-events: none;
  }

  .mark.out {
    color: var(--red);
  }

  .mark.maybe {
    color: var(--blue);
    font-size: 19px;
  }

  @media (min-width: 860px) {
    .cols,
    .rows {
      font-size: 12px;
    }

    .room {
      font-size: 10px;
      top: 4px;
      left: 6px;
    }

    .nm {
      font-size: 11px;
    }
  }
</style>
