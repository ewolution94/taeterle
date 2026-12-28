<!--
  Santa Limonia (season 2): the island as the town is drawn, only in the sun. The places are in colour from
  the start, and one that isn't built yet is staked out with string. What moves is a layer of small elements
  over the drawing, as in Town.svelte. Its sheets are in shared/isle.mjs.
-->
<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';
  import { FLOORS } from '../lib/floors';
  import Face from './Face.svelte';
  import Glyph from './Glyph.svelte';
  import Quay from './Quay.svelte';
  import { SEATS } from '../../shared/clues.mjs';
  import { isLarge, islandScenes, sceneName, sceneOf } from '../../shared/scenes.mjs';
  import { squareOnSheet, walls } from '../../shared/town.mjs';
  import { PLACES, isle } from '../../shared/isle.mjs';
  import { t, type Lang } from '../lib/i18n';
  import type { Case } from '../lib/game.svelte';

  type Sheet = typeof isle.tall;
  type Spot = { at: [number, number, number, number]; label: [number, number] };
  type Scene = (typeof islandScenes)[number];
  type Box = { x: number; y: number; w: number; h: number };

  let { lang, next, given, counts, openIn, still, away, onpick, onsail }: {
    lang: Lang;
    next: Case | null;
    given: boolean;
    counts: Record<string, { done: number; total: number }>;
    openIn: Set<string>;
    still: boolean;
    /** The ferry is at sea. */
    away: boolean;
    onpick: (scene: string) => void;
    onsail: () => void;
  } = $props();

  const laptop = new MediaQuery('min-width: 900px');
  const sheet = $derived<Sheet>(laptop.current ? (isle.wide as unknown as Sheet) : isle.tall);
  const spotOf = (id: string) => (sheet.spots as unknown as Record<string, Spot>)[id];
  const boxOf = (id: string) => (sheet.boxes as unknown as Record<string, Box>)[id];
  const sceneAt = (id: string): Scene | undefined => islandScenes.find((s: Scene) => s.id === id);
  const places = Object.entries(PLACES).map(([id, place]) => ({ id, place, scene: sceneAt(id) }));

  let width = $state(0);
  const scale = $derived(width ? width / sheet.w : 1);

  const pin = $derived.by(() => {
    if (!next) return null;
    const scene = sceneOf(next);
    const cell = next.solution[next.victim];
    const { at } = spotOf(scene.id);
    const [x, y, size] = at;
    return {
      ...(given ? squareOnSheet(at, scene.n, cell) : { x: x + size / 2, y: y + size / 2 }),
      scene: scene.id,
      face: scene.cast[next.victim].face,
      room: given ? scene.room[cell] : null,
      ring: { x: x + size / 2, y: y + size / 2, r: size * 0.74 },
    };
  });

  const squares = (scene: Scene, size: number, area: number) => {
    const u = size / scene.n;
    return scene.room.map((r: number, cell: number) => (r === area ? `M${(cell % scene.n) * u} ${Math.floor(cell / scene.n) * u}h${u + 0.2}v${u + 0.2}h${-u - 0.2}z` : '')).join('');
  };
  /** Its own shape on the map, not the square its plan is drawn in: a ship, a tower. */
  const SHAPED = new Set(['yacht', 'leuchtturm']);
  const outline = (scene: Scene, size: number) => {
    const u = size / scene.n;
    const inside = (r: number, c: number) => r >= 0 && c >= 0 && r < scene.n && c < scene.n && !scene.areas[scene.room[r * scene.n + c]].closed;
    let d = '';
    for (let r = 0; r < scene.n; r++)
      for (let c = 0; c < scene.n; c++) {
        if (!inside(r, c)) continue;
        if (!inside(r - 1, c)) d += `M${c * u} ${r * u}h${u}`;
        if (!inside(r + 1, c)) d += `M${c * u} ${(r + 1) * u}h${u}`;
        if (!inside(r, c - 1)) d += `M${c * u} ${r * u}v${u}`;
        if (!inside(r, c + 1)) d += `M${(c + 1) * u} ${r * u}v${u}`;
      }
    return d;
  };
  /** The yacht's hull round its plan, the bow at the top. */
  const hull = (s: number) =>
    `M${-s * 0.1} ${s * 0.25}Q0 ${-s * 0.25} ${s * 0.5} ${-s * 0.42}Q${s} ${-s * 0.25} ${s * 1.1} ${s * 0.25}V${s * 0.96}Q${s * 1.1} ${s * 1.12} ${s * 0.92} ${s * 1.12}H${s * 0.08}Q${-s * 0.1} ${s * 1.12} ${-s * 0.1} ${s * 0.96}Z`;
  const things = (scene: Scene) => [
    ...scene.seats.map((s: { kind: string; cell: number; lies: 'down' | 'across' | null }) => ({ cell: s.cell, lies: s.lies, icon: SEATS[s.kind as keyof typeof SEATS].icon })),
    ...scene.objects,
  ];
  const nameOf = (id: string) => {
    const scene = sceneAt(id);
    return scene ? sceneName(scene, lang) : PLACES[id as keyof typeof PLACES][lang];
  };
</script>

<div
  class={['isle', { still, wide: laptop.current }]}
  bind:clientWidth={width}
  style:aspect-ratio={`${sheet.w} / ${sheet.h}`}
  role="group"
  aria-label={t(lang, 'islandMap')}
>
  <svg class="map" viewBox={`0 0 ${sheet.w} ${sheet.h}`} aria-hidden="true">
    <!-- Sea past every edge of the screen, whichever way the ferry comes. -->
    <rect class="sea" x="-7000" y="-7000" width="14000" height="16000" />
    <path class="shallow far" d={sheet.land} /><path class="shallow" d={sheet.land} />
    <clipPath id="isle-land"><path d={sheet.land} /></clipPath>
    <path class="green" d={sheet.land} />
    <path class="sand" d={sheet.land} clip-path="url(#isle-land)" />
    <path class="coast" d={sheet.land} />
    <g class="contours">{#each sheet.contours as d, i (i)}<path {d} />{/each}</g>
    <g class="path">{#each sheet.paths as path, i (i)}<path d={path.d} />{/each}</g>
    <g class="path inside">{#each sheet.paths as path, i (i)}<path d={path.d} />{/each}</g>
    {#each sheet.trees as tree, i (i)}
      {#if tree.kind === 'palm'}
        <path class="palm" transform={`translate(${tree.x} ${tree.y}) scale(${tree.r / 5}) rotate(${(i * 47) % 360})`} d="M0 0q-3-4 0-9q3 5 0 9zM0 0q3-4 8.6-2.8q-3.800 4.400-8.600 2.800zM0 0q5 1 5.300 7.300q-5.600-2-5.300-7.300zM0 0q0 5-5.300 7.300q-0.900-5.900 5.300-7.300zM0 0q-4.900 1.600-8.600-2.800q5-2.400 8.600 2.800z" />
      {:else}
        <circle class="pine" cx={tree.x} cy={tree.y} r={tree.r} /><circle class="trunk" cx={tree.x} cy={tree.y} r="1" />
      {/if}
    {/each}
    <g class="north" transform={`translate(${sheet.north[0]} ${sheet.north[1]})`}><circle r="16" /><path d="M0 -21L6 6L0 1L-6 6Z" /></g>

    {#each places as { id, place, scene } (id)}
      {@const { at, label } = spotOf(id)}
      {@const size = at[2]}
      {@const { done, total } = counts[id] ?? { done: 0, total: 0 }}
      <g transform={`translate(${at[0]} ${at[1]}) rotate(${at[3]} ${size / 2} ${size / 2})`}>
        {#if scene}
          {@const u = size / scene.n}
          {@const shaped = SHAPED.has(id)}
          {#if id === 'yacht'}<path class="body" d={hull(size)} />{:else if id === 'leuchtturm'}<circle class="body" cx={size / 2} cy={size / 2} r={size * 0.66} />{/if}
          {#each scene.areas as area, i (area.key)}{#if !(shaped && area.closed)}<path d={squares(scene, size, i)} fill={(FLOORS[area.floor] ?? FLOORS.wood).base} />{/if}{/each}
          {#if pin?.scene === id && pin.room !== null}<path d={squares(scene, size, pin.room)} class="found" />{/if}
          {#each things(scene) as thing (thing.cell)}
            <g transform={`translate(${(thing.cell % scene.n) * u + u * 0.08} ${Math.floor(thing.cell / scene.n) * u + u * 0.08})`}><Glyph name={thing.icon} lies={thing.lies} size={u * 0.84} line={1.5} /></g>
          {/each}
          <path d={walls(scene, size)} class="walls" />{#if shaped}<path d={outline(scene, size)} class="frame" />{:else}<rect width={size} height={size} class="frame" />{/if}
        {:else}
          {#if id === 'yacht'}<path class="string" d={`M${-size * 0.12} ${-size * 0.2}Q${size / 2} ${-size * 1.05} ${size * 1.12} ${-size * 0.2}V${size * 1.14}H${-size * 0.12}Z`} />{/if}
          <rect width={size} height={size} class="string plot" />
          <path class="string" d={`M0 0L${size} ${size}M${size} 0L0 ${size}`} opacity="0.35" />
          {#each [[0, 0], [size, 0], [size, size], [0, size]] as [x, y], i (i)}<circle class="peg" cx={x} cy={y} r="2.6" />{/each}
        {/if}
      </g>
      <g class={{ afloat: id === 'yacht', later: !scene }}>
        <text class="name" x={label[0]} y={label[1]}>{nameOf(id)}</text>
        {#if scene}
          <rect class="bar" x={label[0] - 30} y={label[1] + 5} width="60" height="4" />
          <rect class="bar full" x={label[0] - 30} y={label[1] + 5} width={total ? (60 * done) / total : 0} height="4" />
          <text class="count" x={label[0]} y={label[1] + 20}>{total > 0 && done === total ? t(lang, 'allSolved') : t(lang, 'countOf', { n: done, total })}{isLarge(scene) ? ` · ${t(lang, 'largeShort')}` : ''}</text>
        {:else}
          <text class="count" x={label[0]} y={label[1] + 14}>{t(lang, 'notYet')}{place.n > 8 ? ` · ${t(lang, 'largeShort')}` : ''}</text>
        {/if}
      </g>
    {/each}
  </svg>

  <div class="moving" style:transform={`scale(${scale})`} style:width={`${sheet.w}px`} style:height={`${sheet.h}px`} aria-hidden="true">
    <svg class="layer waves" width={sheet.w} height={sheet.h}><path d={sheet.waves} /></svg>
    {#each [...openIn] as id (id)}
      {@const { at } = spotOf(id)}
      <svg class="flag" style:left={`${at[0] + at[2] - 8}px`} style:top={`${at[1] - 16}px`} width="24" height="28" viewBox="0 0 24 28"><path d="M2 27V1" /><path class="cloth" d="M2 1H22L17 7L22 13H2Z" /></svg>
    {/each}
    {#if pin && !away}
      {#each [0, 1] as i (i)}
        <i class="ring" style:left={`${pin.ring.x - pin.ring.r}px`} style:top={`${pin.ring.y - pin.ring.r}px`} style:width={`${pin.ring.r * 2}px`} style:height={`${pin.ring.r * 2}px`} style:animation-delay={`${-i * 1.5}s`}></i>
      {/each}
      <div class="pin" style:left={`${pin.x - 26}px`} style:top={`${pin.y - 64}px`}>
        <svg width="52" height="66" viewBox="0 0 52 66"><path d="M26 66L16 46H36Z" /><circle cx="26" cy="26" r="26" /></svg>
        <span><Face face={pin.face} size={44} victim /></span>
      </div>
    {/if}
  </div>

  <Quay {sheet} text={t(lang, 'toTown')} label={t(lang, 'sailBack')} {away} {still} {onsail} />

  {#each places as { id, scene } (id)}
    {#if scene}
      {@const box = boxOf(id)}
      {@const { done, total } = counts[id] ?? { done: 0, total: 0 }}
      <button
        class="plain spot"
        style:left={`${(box.x / sheet.w) * 100}%`}
        style:top={`${(box.y / sheet.h) * 100}%`}
        style:width={`${(box.w / sheet.w) * 100}%`}
        style:height={`${(box.h / sheet.h) * 100}%`}
        aria-label={`${nameOf(id)}, ${total > 0 && done === total ? t(lang, 'allSolved') : t(lang, 'solvedOf', { n: done, total })}${next?.scene === id ? `, ${t(lang, 'goOnHere')}` : ''}`}
        onclick={() => onpick(id)}
      ></button>
    {/if}
  {/each}
</div>

<style>
  .isle {
    position: relative;
    width: 100%;
    --sea: #c4e3e6;
  }

  .map {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  text {
    font-family: 'Archivo', var(--ewo-sans);
    text-anchor: middle;
  }

  .sea {
    fill: var(--sea);
  }

  /* Bright water round the coast, then sand, then the green inland. */
  .shallow {
    fill: none;
    stroke: #dcf1ef;
    stroke-width: 26;
    stroke-linejoin: round;
  }

  .shallow.far {
    stroke: #d0eaea;
    stroke-width: 48;
  }

  .green {
    fill: #e9edcf;
  }

  /* The beach all round: the coast's line, drawn broad and cut off at the water. */
  .sand {
    fill: none;
    stroke: #f4e6be;
    stroke-width: 46;
    stroke-linejoin: round;
  }

  .coast {
    fill: none;
    stroke: var(--ink);
    stroke-width: 1.4;
  }

  .contours path {
    fill: #d9dfae;
    fill-opacity: 0.3;
    stroke: #a9ad72;
    stroke-width: 0.8;
  }

  .path path {
    fill: none;
    stroke: #b59f6c;
    stroke-width: 9.5;
    stroke-linecap: round;
  }

  .path.inside path {
    stroke: #fbf3db;
    stroke-width: 7.5;
  }

  .palm {
    fill: #8fb06a;
    stroke: #55703f;
    stroke-width: 0.8;
    stroke-linejoin: round;
  }

  .pine {
    fill: #c3d3a0;
    stroke: #6c7b5a;
    stroke-width: 0.8;
  }

  .trunk {
    fill: #6c7b5a;
  }

  .north circle {
    fill: none;
    stroke: var(--ink);
  }

  .north path {
    fill: var(--ink);
  }

  .walls {
    fill: none;
    stroke: var(--ink);
    stroke-width: 1.2;
    stroke-linecap: square;
  }

  .body {
    fill: var(--paper, #fdfbf5);
    stroke: var(--ink);
    stroke-width: 1.5;
  }
  .frame {
    stroke-linecap: square;
    fill: none;
    stroke: var(--ink);
    stroke-width: 1.9;
  }

  .found {
    fill: #e58f7c;
    fill-opacity: 0.75;
  }

  .string {
    fill: none;
    stroke: #8c7744;
    stroke-width: 1;
    stroke-dasharray: 4 3;
  }

  .plot {
    fill: rgb(251 249 244 / 0.4);
  }

  .peg {
    fill: #93643f;
    stroke: var(--ink);
    stroke-width: 0.7;
  }

  .name,
  .count {
    paint-order: stroke;
    stroke: #f1edcb;
    stroke-width: 4;
    stroke-linejoin: round;
  }

  .afloat :is(.name, .count) {
    stroke: var(--sea);
  }

  .name {
    font-size: 12.5px;
    font-weight: 700;
    font-variation-settings: 'wdth' 82;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    fill: var(--ink);
  }

  .later .name {
    font-weight: 600;
    fill: #585c4b;
  }

  .count {
    font-size: 11.5px;
    fill: #4f5a52;
  }

  .wide .name {
    font-size: 14px;
  }

  .wide .count {
    font-size: 12.5px;
  }

  .bar {
    fill: #cbc39d;
  }

  .bar.full {
    fill: var(--blue);
  }

  .moving {
    position: absolute;
    left: 0;
    top: 0;
    transform-origin: 0 0;
    pointer-events: none;
  }

  .moving > * {
    position: absolute;
  }

  .layer {
    left: 0;
    top: 0;
    overflow: visible;
  }

  .waves path {
    fill: none;
    stroke: #4f93a3;
    stroke-width: 1.1;
    opacity: 0.55;
  }

  .waves {
    animation: wash 6s ease-in-out infinite alternate;
  }

  @keyframes wash {
    from {
      transform: translateX(-7px);
    }
    to {
      transform: translateX(9px);
    }
  }

  .flag {
    fill: none;
    stroke: var(--blue);
    stroke-width: 1.8;
    stroke-linejoin: round;
  }

  .flag .cloth {
    fill: var(--blue);
  }

  .ring {
    border: 2.4px solid var(--red);
    border-radius: 50%;
    animation: ring 3s ease-out infinite;
  }

  @keyframes ring {
    from {
      transform: scale(0.8);
      opacity: 0.85;
    }
    to {
      transform: scale(1.35);
      opacity: 0;
    }
  }

  .pin {
    width: 52px;
    height: 66px;
    transform-origin: 50% 100%;
    animation: land 0.5s cubic-bezier(0.3, 1.5, 0.5, 1) 0.15s backwards;
  }

  .pin > svg {
    display: block;
    fill: var(--red);
  }

  .pin span {
    position: absolute;
    left: 4px;
    top: 4px;
    width: 44px;
    height: 44px;
  }

  @keyframes land {
    from {
      transform: translateY(-34px) scale(0.7);
      opacity: 0;
    }
  }

  .still .moving * {
    animation-play-state: paused;
  }

  @media (prefers-reduced-motion: reduce) {
    .moving * {
      animation: none !important;
    }

    .ring + .ring {
      display: none;
    }
  }

  .spot {
    position: absolute;
    border-radius: 8px;
  }

  .spot:focus-visible {
    outline: 2.5px solid var(--blue);
    outline-offset: 1px;
  }

  @media (hover: hover) {
    .spot:hover {
      background: rgb(255 255 255 / 0.16);
      box-shadow: 0 0 0 1.5px var(--ink);
    }
  }
</style>
