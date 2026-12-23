<!--
  A small plan for the guide: the case screen's look (Plan.svelte) without the game behind it. What
  turns up one after the other has a `wait` in milliseconds and comes in when the page is on (Guide.svelte's `.on`).
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import Face from './Face.svelte';
  import Floor from './Floor.svelte';
  import Glyph from './Glyph.svelte';
  import { COLS, SEATS } from '../../shared/clues.mjs';
  import { practice as scene } from '../../shared/practice.mjs';
  import type { Lang } from '../lib/i18n';

  type At = { cell: number; wait?: number };
  let { lang, people = [], marks = [], lit = [], names = [], red = null, drawing = false, children }: {
    lang: Lang;
    people?: (At & { who: number; killer?: boolean })[];
    marks?: (At & { ok?: boolean })[];
    lit?: At[];
    names?: (At & { text: string })[];
    /** The room that matters, washed in red. */
    red?: number | null;
    /** The pencil is out. */
    drawing?: boolean;
    children?: Snippet;
  } = $props();

  const n = scene.n;
  const place = (cell: number, wait = 0) => `left:${(cell % n) * (100 / n)}%;top:${Math.floor(cell / n) * (100 / n)}%;--wait:${wait}ms`;
  /** Where each room's name goes: a square nobody is ever on in the guide, so it covers no face. */
  const NAMED = [1, 3, 8];
</script>

<div class={['wrap', { drawing }]}>
  <div class="cols lettered">{#each { length: n } as _, c (c)}<span>{COLS[c]}</span>{/each}</div>
  <div class="rows mono">{#each { length: n } as _, r (r)}<span>{r + 1}</span>{/each}</div>
  <div class="board">
    <Floor scene={{ ...scene, id: 'practice' }} />
    {#if red !== null}
      {#each scene.room as room, cell (cell)}{#if room === red}<span class="sq red" style={place(cell)}></span>{/if}{/each}
    {/if}
    {#each lit as l (l.cell)}<span class="sq step" style={place(l.cell, l.wait)}><i class="lamp"></i></span>{/each}
    {#each scene.seats as s (s.cell)}<span class="sq" style={place(s.cell)}><span class="seat"><Glyph name={SEATS[s.kind as keyof typeof SEATS].icon} /></span></span>{/each}
    {#each scene.objects as o (o.cell)}<span class="sq" style={place(o.cell)}><span class="obj"><Glyph name={o.icon} /></span></span>{/each}
    {#each scene.rooms as room, r (room.key)}<span class="room lettered" style={place(NAMED[r])}>{lang === 'de' ? room.de : room.en}</span>{/each}
    {#each names as note (note.cell)}<span class="sq step" style={place(note.cell, note.wait)}><b class="names">{note.text}</b></span>{/each}
    {#each marks as m (m.cell)}<span class="sq step" style={place(m.cell, m.wait)}><b class={['mark', { ok: m.ok }]}>{m.ok ? '✓' : '✕'}</b></span>{/each}
    {#each people as p (p.who)}
      <span class={['sq step someone', { tape: p.who === 0 }]} style={place(p.cell, p.wait)}>
        <span class={['tok', { victim: p.who === 0, killer: p.killer }]}>
          <span class="ph"><Face face={scene.cast[p.who].face} victim={p.who === 0} /></span>
          <b class="nm lettered">{scene.cast[p.who].name.split(' ')[0]}</b>
        </span>
      </span>
    {/each}
    {@render children?.()}
  </div>
</div>

<style>
  .wrap {
    --rim: 24px;
    width: 100%;
    display: grid;
    grid-template-columns: var(--rim) minmax(0, 1fr);
    grid-template-rows: var(--rim) auto;
    padding: 0 11px 11px 0;
    background: var(--sheet);
    border: 1.3px solid var(--ink);
    border-radius: 3px;
    box-shadow: 0 9px 22px -9px rgb(25 29 34 / 0.5);
  }

  .wrap.drawing {
    background: var(--blue);
    border-color: var(--blue);
  }

  .drawing :is(.cols, .rows) {
    color: #fff;
  }

  .cols,
  .rows {
    display: grid;
    place-items: center;
    font-size: 12px;
    line-height: 1;
    color: var(--ink-2);
  }

  .cols {
    grid-column: 2;
    padding-bottom: 6px;
    grid-template-columns: repeat(4, 1fr);
  }

  .rows {
    grid-row: 2;
    padding-right: 6px;
    grid-template-rows: repeat(4, 1fr);
  }

  .board {
    --c: 25cqi;
    grid-column: 2;
    grid-row: 2;
    position: relative;
    aspect-ratio: 1;
    container-type: inline-size;
  }

  .sq {
    position: absolute;
    width: 25%;
    height: 25%;
    display: grid;
    place-items: center;
  }

  /* Over the guide's bands, so nobody is tinted by them. */
  .someone {
    z-index: 1;
  }

  .red {
    background: rgb(173 51 32 / 0.3);
  }

  .lamp {
    position: absolute;
    inset: 6%;
    border-radius: 4px;
    background: rgb(255 215 72 / 0.72);
    box-shadow: 0 0 0 1.5px rgb(166 112 0 / 0.75);
  }

  .seat {
    width: 90%;
  }

  .obj {
    width: 72%;
    filter: drop-shadow(1px 2px 1px rgb(25 29 34 / 0.28));
  }

  .seat,
  .obj {
    display: grid;
  }

  .seat :global(svg),
  .obj :global(svg) {
    width: 100%;
    height: auto;
  }

  .room {
    position: absolute;
    margin: 6px;
    padding: 0 4px;
    font-size: clamp(8px, calc(25cqi * 0.12), 12px);
    line-height: 1.4;
    letter-spacing: 0.03em;
    background: rgb(251 249 244 / 0.88);
    border-radius: 2px;
    z-index: 2;
  }

  .tape::before {
    content: '';
    position: absolute;
    inset: 7%;
    border: 5px solid var(--red);
    border-image: repeating-linear-gradient(45deg, var(--red) 0 7px, #fff 7px 14px) 5;
  }

  .tok {
    position: relative;
    display: grid;
    justify-items: center;
    width: 100%;
    padding-top: 5%;
  }

  .ph {
    width: 60%;
    aspect-ratio: 1;
    border-radius: 50%;
    filter: drop-shadow(1px 2px 2px rgb(25 29 34 / 0.35));
  }

  .killer .ph {
    box-shadow: 0 0 0 5px var(--red);
  }

  .nm {
    margin-top: -3%;
    padding: 0 4px;
    font-size: clamp(8px, calc(25cqi * 0.13), 13px);
    font-variation-settings: 'wdth' 76;
    letter-spacing: 0.02em;
    line-height: 1.3;
    background: var(--sheet);
    border-radius: 2px;
    z-index: 1;
  }

  :is(.victim, .killer) .nm {
    background: var(--red);
    color: #fff;
  }

  .mark {
    display: grid;
    place-items: center;
    width: 46%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: rgb(251 249 244 / 0.88);
    font-size: calc(25cqi * 0.32);
    line-height: 1;
    color: var(--red);
    z-index: 1;
  }

  .mark.ok {
    background: var(--blue);
    color: #fff;
  }

  .names {
    padding: 1px 6px;
    border-radius: 3px;
    background: rgb(251 249 244 / 0.9);
    font-family: 'Archivo', var(--ewo-sans);
    font-variation-settings: 'wdth' 76;
    font-size: calc(25cqi * 0.23);
    line-height: 1.25;
    color: var(--blue);
    z-index: 1;
  }
</style>
