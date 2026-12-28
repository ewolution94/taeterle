<!--
  What the building stands on, behind the whole case: the town map's ground seen from closer. The
  sea under the freighter, snow round the hut, a beach by the baths. It fills whatever screen there
  is; the drawing is still, and only the waves and the snowfall move, as whole layers.
-->
<script lang="ts">
  import { contour } from '../../shared/town.mjs';
  import { mulberry32 } from '../../shared/generate.mjs';

  let { ground, still = false }: { ground: string; still?: boolean } = $props();

  type Kind = { base: string; joint: string; size: [number, number]; d: string; things: string[]; pitch: number; hills?: boolean };
  const GROUNDS: Record<string, Kind> = {
    paving: { base: '#e6e1d6', joint: '#d0c9ba', size: [64, 64], d: 'M0 0H64M0 32H64M20 0V32M52 32V64', things: ['planter', 'planter', 'table'], pitch: 150 },
    lawn: { base: '#d6dfc0', joint: '#b4c396', size: [90, 90], d: 'M16 30l-3 -8M16 30v-10M16 30l3 -8M62 70l-3 -8M62 70v-10M62 70l3 -8', things: ['tree', 'tree', 'bush', 'tree'], pitch: 118 },
    plaza: { base: '#e0dad3', joint: '#c9c0b6', size: [32, 32], d: 'M0 16q8 -12 16 0t16 0M-8 32q8 -12 16 0t16 0t16 0M-8 0q8 -12 16 0t16 0t16 0', things: ['light', 'tree', 'light'], pitch: 150 },
    gravel: { base: '#e5dfcf', joint: '#c3b999', size: [44, 44], d: 'M6 9h1M22 4h1M36 16h1M13 27h1M30 33h1M4 39h1M40 41h1', things: ['hedge', 'cypress', 'cypress'], pitch: 132 },
    sand: { base: '#efe2be', joint: '#d5c290', size: [52, 52], d: 'M6 12h1M24 5h1M43 18h1M15 33h1M34 41h1M48 47h1M3 48h1', things: ['parasol', 'towel', 'parasol', 'ball'], pitch: 138 },
    sea: { base: '#c3dbe2', joint: '#93bac7', size: [1, 1], d: '', things: ['buoy', 'none', 'none', 'none'], pitch: 210 },
    snow: { base: '#e9eef1', joint: '#c6d2d9', size: [1, 1], d: '', things: ['fir', 'fir', 'none', 'fir'], pitch: 116, hills: true },
    garden: { base: '#d3dfbd', joint: '#c3d2a9', size: [120, 120], d: 'M15 0V120M45 0V120M75 0V120M105 0V120', things: ['roses', 'cypress', 'roses', 'hedge'], pitch: 142 },
    tarmac: { base: '#d6d8d6', joint: '#f3f1e6', size: [120, 120], d: 'M60 8V52M60 74V112', things: ['none', 'lantern', 'none', 'none'], pitch: 170 },
    pines: { base: '#dcd9b6', joint: '#b5aa79', size: [60, 60], d: 'M8 12l5 3M34 6l-4 4M50 28l5 2M20 36l-5 3M42 50l4 -4M10 54l5 1', things: ['tree', 'tree', 'bush', 'none'], pitch: 124 },
    rails: { base: '#d9d6cd', joint: '#b3afa3', size: [56, 210], d: 'M8 44v32M22 44v32M36 44v32M50 44v32M0 51H56M0 69H56M8 104v32M22 104v32M36 104v32M50 104v32M0 111H56M0 129H56', things: ['none', 'lantern', 'none', 'bush'], pitch: 178 },
    hill: { base: '#d9dcea', joint: '#aab0cd', size: [90, 90], d: 'M16 30l-3 -8M16 30v-10M16 30l3 -8M62 70l-3 -8M62 70v-10M62 70l3 -8', things: ['bush', 'none', 'nighttree', 'none'], pitch: 126, hills: true },
  };
  const uid = $props.id();
  const kind = $derived(GROUNDS[ground] ?? GROUNDS.lawn);

  let width = $state(0);
  let height = $state(0);

  const LEAVES = [31, 47, 59].map((seed) => contour(0, 0, 24, 24, seed));

  /** Things on the ground, on a loose grid: never two on top of each other, never in a row. */
  const things = $derived.by(() => {
    if (!width || !height) return [];
    const random = mulberry32(ground.length * 97 + 5);
    const { pitch } = kind;
    const list: { x: number; y: number; what: string; turn: number; size: number; pick: number }[] = [];
    for (let row = 0; row * pitch * 0.8 < height + pitch; row++) {
      for (let col = -1; col * pitch < width + pitch; col++) {
        const pick = Math.floor(random() * 12);
        list.push({
          x: Math.round((col + (row % 2) / 2 + (random() - 0.5) * 0.5) * pitch),
          y: Math.round((row + (random() - 0.5) * 0.5) * pitch * 0.8),
          what: kind.things[pick % kind.things.length],
          turn: Math.round(random() * 360),
          size: 0.75 + random() * 0.55,
          pick,
        });
      }
    }
    return list;
  });

  const hills = $derived(
    !kind.hills || !width
      ? []
      : [[0.08, 0.2, 3], [0.95, 0.45, 8], [0.25, 1, 5]].flatMap(([x, y, seed]) =>
          [1, 2, 3, 4, 5].map((i) => contour(x * width, y * height, i * Math.max(70, width * 0.075), i * Math.max(60, height * 0.08), seed)),
        ),
  );
</script>

<div class={['ground', { still }]} style:background={kind.base} style:--joint={kind.joint} bind:clientWidth={width} bind:clientHeight={height} aria-hidden="true">
  <svg {width} {height}>
    {#if kind.d}
      <defs>
        <pattern id={`${uid}-g`} width={kind.size[0]} height={kind.size[1]} patternUnits="userSpaceOnUse">
          <path d={kind.d} fill="none" stroke={kind.joint} stroke-width="1.5" stroke-linecap="round" />
        </pattern>
      </defs>
      <rect {width} {height} fill={`url(#${uid}-g)`} />
    {/if}
    {#each hills as d, i (i)}<path class="hill" {d} />{/each}
    {#each things as thing, i (i)}
      <g transform={`translate(${thing.x} ${thing.y}) rotate(${thing.turn}) scale(${thing.size.toFixed(2)})`}>
        {#if thing.what === 'tree' || thing.what === 'nighttree'}
          <path class={['leaf', { night: thing.what === 'nighttree' }]} d={LEAVES[thing.pick % 3]} />
          <path class="twig" d="M0 0L13 -6M0 0L-9 -13M0 0L-12 8M0 0L5 14" /><circle class="trunk" r="2.4" />
        {:else if thing.what === 'bush'}
          <circle class={['leaf', { night: ground === 'hill' }]} r="9" /><circle class={['leaf', { night: ground === 'hill' }]} cx="12" cy="5" r="7" /><circle class="trunk" r="1.4" />
        {:else if thing.what === 'planter'}
          <rect class="box" x="-19" y="-19" width="38" height="38" rx="2" /><path class="leaf" transform="scale(.64)" d={LEAVES[thing.pick % 3]} /><circle class="trunk" r="2" />
        {:else if thing.what === 'table'}
          <circle class="seat" cx="-19" r="6" /><circle class="seat" cx="19" r="6" /><circle class="cloth" r="13" /><circle class="plate" cx="-4" cy="2" r="3.4" /><circle class="plate" cx="5" cy="-3" r="3.4" />
        {:else if thing.what === 'light'}
          <circle class="glow" r="30" /><circle class="glow" r="17" /><circle class="bulb" r="6" /><path class="twig" d="M-9 0H9M0 -9V9" />
        {:else if thing.what === 'hedge'}
          <rect class="leaf" x="-34" y="-8" width="68" height="16" rx="6" />
        {:else if thing.what === 'roses'}
          <circle class="box" r="21" /><circle class="leaf" r="17" /><circle class="rose" cx="-7" cy="-5" r="3.6" /><circle class="rose" cx="6" cy="-8" r="3.2" /><circle class="rose" cx="8" cy="5" r="3.8" /><circle class="rose" cx="-4" cy="8" r="3.4" /><circle class="rose" cx="0" cy="-1" r="2.6" />
        {:else if thing.what === 'lantern'}
          <circle class="glow" r="26" /><rect class="cloth" x="-6" y="-6" width="12" height="12" rx="2" /><circle class="bulb" r="3" />
        {:else if thing.what === 'cypress'}
          <circle class="leaf" r="12" /><circle class="twig" r="7" /><circle class="twig" r="2.6" />
        {:else if thing.what === 'parasol'}
          <circle class="cloth" r="25" /><path class={['stripe', { sea: thing.pick % 2 }]} d="M0 0L25 0A25 25 0 0 1 17.7 17.7ZM0 0L0 25A25 25 0 0 1 -17.7 17.7ZM0 0L-25 0A25 25 0 0 1 -17.7 -17.7ZM0 0L0 -25A25 25 0 0 1 17.7 -17.7Z" /><circle class="outline" r="25" /><circle class="trunk" r="2" />
        {:else if thing.what === 'towel'}
          <rect class="cloth" x="-11" y="-22" width="22" height="44" rx="1.5" /><path class={['stripe', { sea: !(thing.pick % 2) }]} d="M-11 -14H11V-7H-11ZM-11 7H11V14H-11Z" />
        {:else if thing.what === 'ball'}
          <circle class="cloth" r="7" /><path class="stripe" d="M0 0L7 0A7 7 0 0 1 0 7ZM0 0L-7 0A7 7 0 0 1 0 -7Z" /><circle class="outline" r="7" />
        {:else if thing.what === 'fir'}
          <path class="fir" d="M0.0 -24.0L4.1 -19.3L8.9 -20.0L11.4 -15.7L18.2 -16.4L14.8 -8.5L24.8 -8.0L17.8 -1.9L22.9 2.4L19.1 6.2L19.2 11.1L14.0 12.6L14.9 20.5L6.8 15.4L5.3 25.0L0.0 18.6L-4.6 21.8L-8.2 18.4L-13.4 18.5L-13.4 12.1L-22.5 13.0L-16.1 5.2L-24.6 2.6L-19.2 -2.0L-20.8 -6.8L-17.2 -9.9L-17.7 -15.9L-10.2 -14.1L-10.6 -23.9L-3.6 -17.0Z" /><path class="snowcap" d="M0.0 -16.0L3.2 -12.1L7.8 -13.5L7.5 -7.5L14.5 -8.4L11.9 -3.2L15.0 -0.0L10.5 2.8L14.9 8.6L8.4 8.4L7.3 12.7L2.9 11.0L0.0 17.4L-2.9 11.0L-7.3 12.6L-8.4 8.4L-15.0 8.6L-10.5 2.8L-15.0 0.0L-11.9 -3.2L-14.5 -8.4L-7.5 -7.5L-7.8 -13.5L-3.2 -12.1Z" /><path class="fir" d="M0.0 -8.5L2.0 -5.4L5.2 -6.2L5.1 -3.0L7.8 -1.4L6.0 1.1L6.7 3.9L3.9 4.7L2.7 7.3L0.0 6.0L-2.7 7.5L-3.8 4.5L-7.2 4.2L-5.5 1.0L-8.6 -1.5L-4.6 -2.7L-5.8 -6.9L-1.8 -4.9Z" />
        {:else if thing.what === 'buoy'}
          <circle class="wake" r="15" /><circle class="buoy" r="7" /><circle class="plate" r="3" />
        {/if}
      </g>
    {/each}
  </svg>
  {#if ground === 'sea'}<i class="waves"></i><i class="waves far"></i>{/if}
  {#if ground === 'snow'}<i class="flakes"></i><i class="flakes far"></i>{/if}
</div>

<style>
  .ground {
    position: fixed;
    inset: 0;
    z-index: -1;
    overflow: hidden;
    --leaf: #c3d2a5;
    --leaf-ink: #75885a;
    --line: rgb(25 29 34 / 0.62);
  }

  svg {
    display: block;
    opacity: 0.85;
    stroke-width: 1.2;
    stroke-linejoin: round;
  }

  .hill {
    fill: none;
    stroke: var(--joint);
    stroke-width: 1.1;
  }

  .leaf {
    fill: var(--leaf);
    stroke: var(--leaf-ink);
  }

  .leaf.night {
    fill: #bcc6cf;
    stroke: #7b88a1;
  }

  .twig {
    fill: none;
    stroke: var(--leaf-ink);
    stroke-linecap: round;
    opacity: 0.75;
  }

  .trunk {
    fill: var(--leaf-ink);
  }

  .box {
    fill: #cdb48e;
    stroke: var(--line);
  }

  .seat {
    fill: #c5836f;
    stroke: var(--line);
  }

  .rose {
    fill: #c65b4c;
    stroke: #8d3a2e;
  }

  .cloth,
  .plate {
    fill: #fbf9f4;
    stroke: var(--line);
  }

  .outline,
  .wake {
    fill: none;
    stroke: var(--line);
  }

  .wake {
    stroke: #fff;
    stroke-width: 2;
  }

  .stripe {
    fill: #cf6a55;
  }

  .stripe.sea {
    fill: #6fa0bd;
  }

  .buoy {
    fill: #cf5a43;
    stroke: var(--line);
  }

  .glow {
    fill: #ffdc7d;
    opacity: 0.28;
  }

  .bulb {
    fill: #ffd76a;
    stroke: var(--line);
  }

  .fir {
    fill: #a9bfae;
    stroke: #6d8878;
  }

  .snowcap {
    fill: #fff;
  }

  .waves,
  .flakes {
    position: absolute;
    will-change: transform;
  }

  .waves {
    inset: 0 -80px;
    background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='96' fill='none' stroke='%2386b1bf' stroke-width='1.6' stroke-linecap='round'%3E%3Cpath d='M14 22q9 -8 18 0t18 0M98 66q9 -8 18 0t18 0'/%3E%3C/svg%3E");
    animation: drift 7s ease-in-out infinite alternate;
  }

  .waves.far {
    background-position: 62px 44px;
    opacity: 0.55;
    animation: drift 11s ease-in-out infinite alternate-reverse;
  }

  @keyframes drift {
    from {
      transform: translateX(-26px);
    }
    to {
      transform: translateX(26px);
    }
  }

  .flakes {
    inset: -240px 0 0;
    background:
      radial-gradient(circle at 30px 40px, #fff 2.6px, transparent 3.2px),
      radial-gradient(circle at 130px 90px, #fff 2px, transparent 2.6px),
      radial-gradient(circle at 84px 170px, #fff 3px, transparent 3.6px),
      radial-gradient(circle at 176px 214px, #fff 2.2px, transparent 2.8px);
    background-size: 200px 240px;
    animation: fall 13s linear infinite;
  }

  .flakes.far {
    background-position: 90px 60px;
    opacity: 0.6;
    animation-duration: 21s;
  }

  @keyframes fall {
    to {
      transform: translateY(240px);
    }
  }

  .still i {
    animation-play-state: paused;
  }

  @media (prefers-reduced-motion: reduce) {
    i {
      animation: none !important;
    }
  }
</style>
