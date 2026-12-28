<!--
  The site plan: the scenes as the buildings they are, on streets, hills, a railway and a bay. A phone
  gets the tall sheet, a laptop the wide one (shared/town.mjs has both).

  What stands still is one SVG. What moves (cars, the freighter, smoke, the observatory's beam, the
  waves, the pin's rings) is a layer of small elements over it that only ever transform and fade, so
  the compositor moves them and the drawing itself is never painted twice. They hold still under an
  open sheet and with reduced motion. The buildings are tapped through real buttons laid over them.
-->
<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';
  import { backOut } from 'svelte/easing';
  import { FLOORS } from '../lib/floors';
  import Face from './Face.svelte';
  import Glyph from './Glyph.svelte';
  import Quay from './Quay.svelte';
  import { isLarge, sceneName, scenes } from '../../shared/scenes.mjs';
  import { squareOnSheet, town, walls } from '../../shared/town.mjs';
  import { t, type Lang } from '../lib/i18n';
  import type { Case } from '../lib/game.svelte';

  type Sheet = typeof town.tall;
  type Spot = { at: [number, number, number, number]; label: [number, number] };
  type Scene = (typeof scenes)[number];

  let { lang, next, given, counts, openIn, still, ferry, away, onpick, onsail }: {
    lang: Lang;
    /** The case the dock offers: the pin stands on it. */
    next: Case | null;
    /** Whether its victim's room may be shown; without, the pin only points at the building. */
    given: boolean;
    /** Solved and shelved, per scene. */
    counts: Record<string, { done: number; total: number }>;
    /** Scenes with a case left open, the pin's aside: they fly a flag. */
    openIn: Set<string>;
    /** Something lies over the map: hold everything still. */
    still: boolean;
    /** The ferry to the island: not there, at the pier with its sign, or ready to sail. */
    ferry: 'none' | 'soon' | 'ready';
    /** It's at sea. */
    away: boolean;
    onpick: (scene: string) => void;
    onsail: () => void;
  } = $props();

  const laptop = new MediaQuery('min-width: 900px');
  const calm = new MediaQuery('prefers-reduced-motion: reduce');
  const sheet = $derived<Sheet>(laptop.current ? town.wide : town.tall);
  const spotOf = (id: string) => (sheet.spots as unknown as Record<string, Spot>)[id];

  let width = $state(0);
  const scale = $derived(width ? width / sheet.w : 1);

  const plans = scenes.map((scene: Scene) => ({
    scene,
    size: town.tall.spots[scene.id as keyof typeof town.tall.spots].at[2] as number,
  }));

  // The victim lies on a known square, so the pin's tip and the red room give nothing away. Whoever places
  // the victim themselves gets the middle of the building.
  const pin = $derived.by(() => {
    const scene = next && scenes.find((s: Scene) => s.id === next.scene);
    if (!next || !scene) return null;
    const cell = next.solution[next.victim];
    const spot = spotOf(scene.id);
    const [x, y, size] = spot.at;
    return {
      ...(given ? squareOnSheet(spot.at, scene.n, cell) : { x: x + size / 2, y: y + size / 2 }),
      scene: scene.id,
      face: scene.cast[next.victim].face,
      room: given ? scene.room[cell] : null,
      ring: { x: x + size / 2, y: y + size / 2, r: size * 0.74 },
    };
  });

  const redRoom = (id: string) => (pin && pin.scene === id ? pin.room : null);

  /** The building a pointer is over, or the keyboard is on: it's picked up off the sheet, its rooms in colour. */
  let hot = $state<string | null>(null);
  const cool = (id: string) => {
    if (hot === id) hot = null;
  };

  /** A finger has no hover, and one that lands on a building may only want to scroll: it's picked up on
      the tap itself, seen for a moment, and lies there in colour until its sheet is closed again. */
  let finger = false;
  let held = false;
  function pick(id: string) {
    if (!finger) return onpick(id);
    hot = id;
    setTimeout(() => {
      held = true;
      onpick(id);
    }, 170);
  }
  $effect(() => {
    if (still || !held) return;
    held = false;
    hot = null;
  });

  const floorOf = (scene: Scene, room: number) => (FLOORS[scene.rooms[room].floor] ?? FLOORS.wood).base;

  /** Up off the sheet and back down again, from wherever it is at that moment. */
  function lift(_node: Element) {
    return {
      duration: calm.current ? 0 : 240,
      easing: backOut,
      css: (t: number) => `transform: scale(${1 + 0.08 * t}); opacity: ${Math.min(1, Math.max(0, t * 3))}`,
    };
  }

  const roomSquares = (scene: Scene, size: number, room: number) => {
    const u = size / scene.n;
    return scene.room
      .map((r: number, cell: number) => (r === room ? `M${(cell % scene.n) * u} ${Math.floor(cell / scene.n) * u}h${u + 0.2}v${u + 0.2}h${-u - 0.2}z` : ''))
      .join('');
  };

  /** A car on a road: the road's own points as keyframes, so the compositor drives it. */
  type Drive = { along: { x: number; y: number }[]; from: number; still: boolean; pace?: number };
  function drive(node: HTMLElement, options: Drive) {
    let animation: Animation | null = null;
    const start = ({ along, from, still: held, pace = 21 }: Drive) => {
      animation?.cancel();
      // Keyframes placed by the way they've gone, so a car keeps its speed through the bends.
      const gone = [0];
      for (let i = 1; i < along.length; i++) gone.push(gone[i - 1] + Math.hypot(along[i].x - along[i - 1].x, along[i].y - along[i - 1].y));
      const way = gone[gone.length - 1];
      const time = (way / pace) * 1000;
      let turn = 0;
      const frames = along.map((p, i) => {
        const q = along[Math.min(i + 1, along.length - 1)];
        if (q !== p) turn = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
        return { transform: `translate(${p.x}px, ${p.y}px) rotate(${turn}deg)`, offset: gone[i] / way };
      });
      if (calm.current) {
        node.style.transform = frames[Math.floor(frames.length * from)].transform;
        return;
      }
      animation = node.animate(frames, { duration: time, iterations: Infinity });
      animation.currentTime = time * from;
      if (held) animation.pause();
    };
    start(options);
    let last = options;
    return {
      update(next: Drive) {
        if (next.along !== last.along) start(next);
        else if (next.still) animation?.pause();
        else animation?.play();
        last = next;
      },
      destroy: () => animation?.cancel(),
    };
  }
</script>

{#snippet surroundings(id: string, z: number)}
  {@const c = z / 2}
  {#if id === 'sternwarte'}
    <circle cx={c} cy={c} r={z * 0.78} class="ground" /><circle cx={c} cy={c} r={z * 0.72} class="hair" />
  {:else if id === 'wendelstein'}
    <path class="ground" d={`M-7 -7H${z + 7}V${z + 7}H-7Z`} /><path class="hair" d={`M-7 ${c}H${z + 7}`} />
  {:else if id === 'mirabeau'}
    <path class="ground" d={`M-9 -9H${z + 9}V${z + 9}H-9Z`} />
  {:else if id === 'abendrot'}
    <path class="hair hedge" d={`M-14 -14H${z + 14}V${z + 14}H-14Z`} />
  {:else if id === 'kolibri'}
    <path class="ground" d={`M-8 ${z}A${c + 8} 34 0 0 0 ${z + 8} ${z}Z`} />
  {:else if id === 'seebad'}
    <rect class="pool" x={z + 8} y="9" width="23" height={z - 18} rx="3" />
    <path class="lane" d={`M${z + 15.7} 13V${z - 13}M${z + 23.3} 13V${z - 13}`} />
  {:else if id === 'steinhaus'}
    {#each [0, 1, 2, 3, 4, 5] as i (i)}<circle class="column" cx={8 + (i * (z - 16)) / 5} cy={z + 7} r="2.6" />{/each}
  {:else if id === 'grandhotel'}
    <path class="ground" d={`M-7 -7H${z + 7}V${z + 7}H-7Z`} />
    {#each [[-4, -4], [z + 4, -4], [z + 4, z + 4], [-4, z + 4]] as [x, y], i (i)}<circle class="ground" cx={x} cy={y} r="10" /><circle class="hair" cx={x} cy={y} r="5" />{/each}
  {:else if id === 'bahnhof'}
    <path class="ground" d={`M-6 -6H${z + 6}V${z + 6}H-6Z`} /><path class="hair" d={`M-6 -2H${z + 6}`} />
  {:else if id === 'nordwind'}
    <path class="ground" d={`M${-z * 0.28} ${-z * 0.75}Q${c} ${-z * 1.55} ${z * 1.28} ${-z * 0.75}V${z * 1.35}Q${c} ${z * 1.62} ${-z * 0.28} ${z * 1.35}Z`} />
    <path class="hair" d={`M${-z * 0.17} ${-z * 0.68}Q${c} ${-z * 1.34} ${z * 1.17} ${-z * 0.68}V${z * 1.27}Q${c} ${z * 1.49} ${-z * 0.17} ${z * 1.27}Z`} />
    <rect class="hair" x={c - 12} y={-z * 0.62} width="24" height="22" /><circle class="hair" cx={c} cy={z * 1.2} r="7" />
  {/if}
{/snippet}

<!-- What stands on the sheet at this spot, as one shape: its shadow and the paper edge it's cut out with. -->
{#snippet outline(id: string, z: number)}
  {@const c = z / 2}
  {@const box = (m: number) => `M${-m} ${-m}H${z + m}V${z + m}H${-m}Z`}
  <g>
    {#if id === 'sternwarte'}<circle cx={c} cy={c} r={z * 0.78} />
    {:else if id === 'nordwind'}<path d={`M${-z * 0.28} ${-z * 0.75}Q${c} ${-z * 1.55} ${z * 1.28} ${-z * 0.75}V${z * 1.35}Q${c} ${z * 1.62} ${-z * 0.28} ${z * 1.35}Z`} />
    {:else if id === 'kolibri'}<path d={box(0)} /><path d={`M-8 ${z}A${c + 8} 34 0 0 0 ${z + 8} ${z}Z`} />
    {:else if id === 'seebad'}<path d={box(0)} /><rect x={z + 8} y="9" width="23" height={z - 18} rx="3" />
    {:else if id === 'steinhaus'}<path d={`M0 0H${z}V${z + 9}H0Z`} />
    {:else if id === 'grandhotel'}<path d={box(7)} />{#each [[-4, -4], [z + 4, -4], [z + 4, z + 4], [-4, z + 4]] as [x, y], i (i)}<circle cx={x} cy={y} r="10" />{/each}
    {:else}<path d={box(({ wendelstein: 7, mirabeau: 9, abendrot: 14, bahnhof: 6 } as Record<string, number>)[id] ?? 0)} />{/if}
  </g>
{/snippet}

{#snippet building(scene: Scene, size: number, closed: boolean, red: number | null, lit = false)}
  {@const u = size / scene.n}
  {@render surroundings(scene.id, size)}
  <rect width={size} height={size} class={['floor', { closed }]} />
  {#if lit}{#each scene.rooms as room, i (room.key)}<path class="room" d={roomSquares(scene, size, i)} fill={floorOf(scene, i)} style:animation-delay={`${60 + i * 45}ms`} />{/each}{/if}
  {#if red !== null}<path d={roomSquares(scene, size, red)} class="found" />{/if}
  {#if lit}
    {#each scene.objects as object (object.cell)}
      <g transform={`translate(${(object.cell % scene.n) * u + u * 0.05} ${Math.floor(object.cell / scene.n) * u + u * 0.05})`}><Glyph name={object.icon} lies={object.lies} size={u * 0.9} line={1.3} /></g>
    {/each}
  {:else}
    {#each scene.objects as object (object.cell)}
      <rect class="thing" x={(object.cell % scene.n) * u + u * 0.28} y={Math.floor(object.cell / scene.n) * u + u * 0.28} width={u * (object.lies === 'across' ? 1.44 : 0.44)} height={u * (object.lies === 'down' ? 1.44 : 0.44)} rx="1" />
    {/each}
  {/if}
  <path d={walls(scene, size)} class="walls" /><rect width={size} height={size} class="frame" />
{/snippet}

<!-- The building picked up: cut out of the sheet with a paper edge, its shadow under it, the lights on. -->
{#snippet lifted(scene: Scene, size: number, at: number[])}
  {#if hot === scene.id}
    {@const { label } = spotOf(scene.id)}
    {@const { done, total } = counts[scene.id] ?? { done: 0, total: 0 }}
    {@const turn = `rotate(${at[3]} ${size / 2} ${size / 2})`}
    <svg class="lift" style:left={`${at[0]}px`} style:top={`${at[1]}px`} width={size} height={size} transition:lift>
      <g class="shadow" transform={`translate(4 6) ${turn}`}>{@render outline(scene.id, size)}</g>
      <g transform={turn}>
        <g class="edge ink">{@render outline(scene.id, size)}</g>
        <g class="edge">{@render outline(scene.id, size)}</g>
        {@render building(scene, size, total > 0 && done === total, redRoom(scene.id), true)}
      </g>
    </svg>
    <svg class="layer" width={sheet.w} height={sheet.h}><text class="name hot" x={label[0]} y={label[1]}>{sceneName(scene, lang)}</text></svg>
  {/if}
{/snippet}

<div
  class={['town', { still, wide: laptop.current }]}
  bind:clientWidth={width}
  style:aspect-ratio={`${sheet.w} / ${sheet.h}`}
  role="group"
  aria-label={t(lang, 'map')}
>
  <svg class="map" viewBox={`0 0 ${sheet.w} ${sheet.h}`} aria-hidden="true">
    <g class="contours">{#each sheet.contours as d, i (i)}<path {d} />{/each}</g>
    <path class="sea" d={sheet.sea} />
    <path class="coast" d={sheet.coastD} />
    <path class="coast second" d={sheet.coastD} transform={laptop.current ? 'translate(9 0)' : 'translate(0 9)'} />
    <g class="road">{#each sheet.roads as road, i (i)}<path d={road.d} />{/each}
      {#if sheet.square}<circle cx={sheet.square[0]} cy={sheet.square[1]} r={sheet.square[2]} />{/if}</g>
    <g class="road inside">{#each sheet.roads as road, i (i)}<path d={road.d} />{/each}
      {#if sheet.square}<circle cx={sheet.square[0]} cy={sheet.square[1]} r={sheet.square[2]} />{/if}</g>
    <path class="sleepers" d={sheet.rail.d} /><path class="rails" d={sheet.rail.d} /><path class="rails inside" d={sheet.rail.d} />
    {#each sheet.trees as tree, i (i)}
      <circle class="tree" cx={tree.x} cy={tree.y} r={tree.r} /><circle class="trunk" cx={tree.x} cy={tree.y} r="1" />
    {/each}
    <text class="place" x={sheet.bay[0]} y={sheet.bay[1]}>{t(lang, 'bay')}</text>
    <g class="north" transform={`translate(${sheet.north[0]} ${sheet.north[1]})`}><circle r="16" /><path d="M0 -21L6 6L0 1L-6 6Z" /></g>

    {#each plans as { scene, size } (scene.id)}
      {@const { at, label } = spotOf(scene.id)}
      {@const { done, total } = counts[scene.id] ?? { done: 0, total: 0 }}
      {#if scene.id !== 'nordwind'}
        <g transform={`translate(${at[0]} ${at[1]}) rotate(${at[3]} ${size / 2} ${size / 2})`}>
          {@render building(scene, size, total > 0 && done === total, redRoom(scene.id))}
        </g>
      {/if}
      <g class={{ afloat: scene.id === 'nordwind' }}>
        <text class={['name', { hot: hot === scene.id }]} x={label[0]} y={label[1]}>{sceneName(scene, lang)}</text>
        <rect class="bar" x={label[0] - 30} y={label[1] + 5} width="60" height="4" />
        <rect class="bar full" x={label[0] - 30} y={label[1] + 5} width={total ? (60 * done) / total : 0} height="4" />
        <text class="count" x={label[0]} y={label[1] + 20}>
          {total > 0 && done === total ? t(lang, 'allSolved') : t(lang, 'countOf', { n: done, total })}{isLarge(scene) ? ` · ${t(lang, 'largeShort')}` : ''}
        </text>
      </g>
    {/each}
  </svg>

  <div class="moving" style:transform={`scale(${scale})`} style:width={`${sheet.w}px`} style:height={`${sheet.h}px`} aria-hidden="true">
    <svg class="layer waves" width={sheet.w} height={sheet.h}><path d={sheet.waves} /></svg>
    {#key sheet}
      <i class="sail" style:left={`${sheet.sail[0][0]}px`} style:top={`${sheet.sail[0][1]}px`} style:--to-x={`${sheet.sail[1][0] - sheet.sail[0][0]}px`} style:--to-y={`${sheet.sail[1][1] - sheet.sail[0][1]}px`}>
        <svg width="22" height="24" viewBox="0 0 22 24"><path d="M11 1V17M12 3L20 15H12ZM10 5L4 15H10Z" /><path class="hullet" d="M2 18H20L17 23H5Z" /></svg>
      </i>
      <i class="car" use:drive={{ along: sheet.roads[0].along, from: 0.3, still }}></i>
      <i class="car red" use:drive={{ along: sheet.roads[2].along, from: 0.62, still }}></i>
      <i class="train" use:drive={{ along: sheet.rail.along, from: 0.4, still, pace: 46 }}><b></b><b></b><b></b></i>
    {/key}

    {#each plans as { scene, size } (scene.id)}
      {@const { at } = spotOf(scene.id)}
      {#if scene.id === 'nordwind'}
        {@const { done, total } = counts[scene.id] ?? { done: 0, total: 0 }}
        <div class="layer boat">
          <svg class="layer" width={sheet.w} height={sheet.h}>
            <g transform={`translate(${at[0]} ${at[1]}) rotate(${at[3]} ${size / 2} ${size / 2})`}>
              {@render building(scene, size, total > 0 && done === total, redRoom(scene.id))}
            </g>
          </svg>
          {@render lifted(scene, size, at)}
        </div>
      {:else}
        {@render lifted(scene, size, at)}
      {/if}
      {#if scene.id === 'wendelstein'}
        {#each [0, 1, 2] as i (i)}<i class="smoke" style:left={`${at[0] + 52}px`} style:top={`${at[1] - 12}px`} style:animation-delay={`${-i * 1.7}s`}></i>{/each}
      {:else if scene.id === 'sternwarte'}
        <i class="beam" style:left={`${at[0] + size / 2 - 26}px`} style:top={`${at[1] + size / 2 - 130}px`}></i>
      {/if}
      {#if openIn.has(scene.id)}
        <svg class="flag" style:left={`${at[0] + size - 8}px`} style:top={`${at[1] - 16}px`} width="24" height="28" viewBox="0 0 24 28"><path d="M2 27V1" /><path class="cloth" d="M2 1H22L17 7L22 13H2Z" /></svg>
      {/if}
    {/each}

    {#if pin}
      {#each [0, 1] as i (i)}
        <i class="ring" style:left={`${pin.ring.x - pin.ring.r}px`} style:top={`${pin.ring.y - pin.ring.r}px`} style:width={`${pin.ring.r * 2}px`} style:height={`${pin.ring.r * 2}px`} style:animation-delay={`${-i * 1.5}s`}></i>
      {/each}
      <div class="pin" style:left={`${pin.x - 26}px`} style:top={`${pin.y - 64}px`}>
        <svg width="52" height="66" viewBox="0 0 52 66"><path d="M26 66L16 46H36Z" /><circle cx="26" cy="26" r="26" /></svg>
        <span><Face face={pin.face} size={44} victim /></span>
      </div>
    {/if}
  </div>

  {#if ferry !== 'none'}
    <Quay {sheet} text={t(lang, 'toIsland')} sign={ferry === 'soon' ? t(lang, 'soon') : ''} label={t(lang, ferry === 'soon' ? 'sailSoon' : 'sail')} {away} {still} {onsail} />
  {/if}

  {#each plans as { scene } (scene.id)}
    {@const box = (sheet.boxes as Record<string, { x: number; y: number; w: number; h: number }>)[scene.id]}
    {@const { done, total } = counts[scene.id] ?? { done: 0, total: 0 }}
    <button
      class="plain spot"
      style:left={`${(box.x / sheet.w) * 100}%`}
      style:top={`${(box.y / sheet.h) * 100}%`}
      style:width={`${(box.w / sheet.w) * 100}%`}
      style:height={`${(box.h / sheet.h) * 100}%`}
      aria-label={`${sceneName(scene, lang)}, ${isLarge(scene) ? `${t(lang, 'large')}, ` : ''}${total > 0 && done === total ? t(lang, 'allSolved') : t(lang, 'solvedOf', { n: done, total })}${next?.scene === scene.id ? `, ${t(lang, 'goOnHere')}` : ''}`}
      onclick={() => pick(scene.id)}
      onpointerdown={(event) => (finger = event.pointerType === 'touch')}
      onpointerenter={(event) => event.pointerType !== 'touch' && (hot = scene.id)}
      onpointerleave={(event) => event.pointerType !== 'touch' && cool(scene.id)}
      onfocus={(event) => event.currentTarget.matches(':focus-visible') && (hot = scene.id)}
      onblur={() => cool(scene.id)}
    ></button>
  {/each}
</div>

<style>
  .town {
    position: relative;
    width: 100%;
    /* Its own colours, a drawing's: the sage of a planted tree, the ochre of a contour. */
    --sea: #d5e0e3;
    --ground: #e4dfd2;
    --ochre: #b7a884;
    --leaf: #6c7b5a;
  }

  .map {
    display: block;
    width: 100%;
    height: 100%;
    /* The hills run on behind the title block, the roads and the bay past every edge. */
    overflow: visible;
  }

  text {
    font-family: 'Archivo', var(--ewo-sans);
    text-anchor: middle;
  }

  .contours path {
    fill: #ddd3b8;
    fill-opacity: 0.16;
    stroke: var(--ochre);
    stroke-width: 0.8;
  }

  .sea {
    fill: var(--sea);
  }

  .coast {
    fill: none;
    stroke: var(--blue);
    stroke-width: 1.5;
  }

  .coast.second {
    stroke-width: 0.7;
    opacity: 0.5;
  }

  .road path {
    fill: none;
    stroke: var(--ink-3);
    stroke-width: 17;
  }

  .road circle {
    fill: var(--ink-3);
  }

  .road.inside path {
    stroke: var(--sheet);
    stroke-width: 14.6;
  }

  .road.inside circle {
    fill: var(--sheet);
    transform-box: fill-box;
    transform-origin: center;
    transform: scale(0.93);
  }

  .sleepers {
    fill: none;
    stroke: var(--ink-3);
    stroke-width: 11;
    stroke-dasharray: 1.8 4.6;
  }

  .rails {
    fill: none;
    stroke: var(--ink);
    stroke-width: 6.4;
  }

  .rails.inside {
    stroke: var(--paper);
    stroke-width: 4.2;
  }

  .tree {
    fill: #dfe3d0;
    stroke: var(--leaf);
    stroke-width: 0.7;
  }

  .trunk {
    fill: var(--leaf);
  }

  .place {
    text-anchor: start;
    font-size: 12.5px;
    font-variation-settings: 'wdth' 80;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    fill: #55707f;
  }

  .north circle {
    fill: none;
    stroke: var(--ink);
  }

  .north path {
    fill: var(--ink);
  }

  .ground {
    fill: var(--ground);
    stroke: var(--ink);
    stroke-width: 1.2;
  }

  .lift,
  .boat > * {
    position: absolute;
  }

  .lift {
    overflow: visible;
  }

  .lift .hedge {
    fill: #dbe5c6;
  }

  .edge :global(*) {
    fill: #fff;
    stroke: #fff;
    stroke-width: 7;
    stroke-linejoin: round;
  }

  .edge.ink :global(*) {
    stroke: var(--ink);
    stroke-width: 8.4;
  }

  .shadow :global(*) {
    fill: var(--ink);
    stroke: var(--ink);
    stroke-width: 7;
    stroke-linejoin: round;
  }

  .shadow {
    opacity: 0.2;
  }

  .room {
    animation: lamp 260ms ease-out backwards;
  }

  /* The lights go on room by room, and go on doing it under a sheet that has just opened. */
  .still .moving .room {
    animation-play-state: running;
  }

  @keyframes lamp {
    from {
      opacity: 0;
    }
  }

  .hair {
    fill: none;
    stroke: var(--ink);
    stroke-width: 0.7;
  }

  .hedge {
    stroke-dasharray: 2 3;
  }

  .column {
    fill: var(--ink);
  }

  .pool {
    fill: #a9cbd3;
    stroke: var(--blue);
  }

  .lane {
    stroke: #fff;
    stroke-width: 0.8;
    stroke-dasharray: 3 2;
  }

  .floor {
    fill: var(--sheet);
  }

  .floor.closed {
    fill: #ece1c2;
  }

  .found {
    fill: #e9b9ad;
  }

  .thing {
    fill: none;
    stroke: var(--ink);
    stroke-width: 0.9;
    opacity: 0.55;
  }

  .walls {
    fill: none;
    stroke: var(--ink);
    stroke-width: 1.2;
    stroke-linecap: square;
  }

  .frame {
    fill: none;
    stroke: var(--ink);
    stroke-width: 1.9;
  }

  /* The names keep a paper edge, so a contour never runs into a letter. */
  .name,
  .count {
    paint-order: stroke;
    stroke: var(--paper);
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

  .name.hot {
    fill: var(--blue);
  }

  .count {
    font-size: 11.5px;
    fill: var(--ink-2);
  }

  /* The wide sheet is drawn smaller on a laptop, so its lettering starts larger. */
  .wide .name {
    font-size: 14px;
  }

  .wide .count {
    font-size: 12.5px;
  }

  .bar {
    fill: var(--line);
  }

  .bar.full {
    fill: var(--blue);
  }

  /* ── what moves ── */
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
    stroke: var(--blue);
    stroke-width: 1.1;
    opacity: 0.45;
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

  .boat {
    animation: swell 5s ease-in-out infinite alternate;
  }

  @keyframes swell {
    to {
      transform: translate(5px, 4px);
    }
  }

  .sail {
    animation: sail 34s ease-in-out infinite alternate;
  }

  .sail svg {
    display: block;
    fill: var(--sheet);
    stroke: var(--ink);
    stroke-width: 1.1;
    stroke-linejoin: round;
  }

  .sail .hullet {
    fill: var(--red);
  }

  @keyframes sail {
    to {
      transform: translate(var(--to-x), var(--to-y));
    }
  }

  .car {
    left: -6px;
    top: -3.5px;
    width: 12px;
    height: 7px;
    border-radius: 2px;
    background: var(--blue);
  }

  .car.red {
    background: var(--red);
  }

  .train {
    left: -27px;
    top: -4.5px;
    display: flex;
    gap: 1.5px;
    transform-origin: 27px 4.5px;
  }

  .train b {
    width: 17px;
    height: 9px;
    border: 1px solid var(--ink);
    border-radius: 1.5px;
    background: #e8d6a8;
  }

  .train b:last-child {
    border-radius: 1.5px 5px 5px 1.5px;
    background: var(--red);
  }

  .smoke {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--ink-3);
    opacity: 0;
    animation: smoke 5.1s linear infinite;
  }

  @keyframes smoke {
    0% {
      opacity: 0;
      transform: scale(0.6);
    }
    12% {
      opacity: 0.5;
    }
    100% {
      opacity: 0;
      transform: translate(26px, -44px) scale(1.7);
    }
  }

  .beam {
    width: 52px;
    height: 130px;
    background: #e3c35a;
    opacity: 0.26;
    clip-path: polygon(0 0, 100% 0, 50% 100%);
    transform-origin: 50% 100%;
    transform: rotate(-20deg);
    animation: beam 16s ease-in-out infinite alternate;
  }

  @keyframes beam {
    from {
      transform: rotate(-38deg);
    }
    to {
      transform: rotate(24deg);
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

  .still .moving *,
  .still .moving {
    animation-play-state: paused;
  }

  @media (prefers-reduced-motion: reduce) {
    .moving * {
      animation: none !important;
    }

    .ring + .ring,
    .smoke {
      display: none;
    }
  }

  /* ── what's tapped ── */
  .spot {
    position: absolute;
    border-radius: 8px;
  }

  .spot:focus-visible {
    outline: 2.5px solid var(--blue);
    outline-offset: 1px;
  }
</style>
