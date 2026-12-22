<!--
  What a scene's plan is drawn on: every room with its own floor, the walls thick and in ink with a
  little shade at their feet, windows in the outside ones, and the lines between the squares. The
  floors stay pale, so a face, a name, a pencilled mark and a lit square all still read on them.
-->
<script lang="ts">
  import { innerWalls, roomPaths, squareLines, windows } from '../../shared/floorplan.mjs';

  type Scene = { id: string; n: number; room: number[]; rooms: { floor: string }[] };
  let { scene }: { scene: Scene } = $props();

  const uid = $props.id();
  const size = $derived(scene.n * 100);
  const inner = $derived(innerWalls(scene));
  const rooms = $derived(roomPaths(scene) as string[]);
  const glass = $derived(windows(scene));

  /** Two tones per floor: what it's laid with, and its joints. */
  const FLOORS: Record<string, { base: string; joint: string; size: [number, number]; d: string; fill?: string }> = {
    wood: { base: '#efdcb6', joint: '#d8bd8b', size: [200, 100], d: 'M0 0H200M0 25H200M0 50H200M0 75H200M60 0V25M160 25V50M20 50V75M120 75V100' },
    parquet: { base: '#e6cda2', joint: '#cfae78', size: [50, 50], d: 'M0 0H50V50M0 0V50M0 12.5H25M0 25H50M0 37.5H25M25 0V50M37.5 0V25M12.5 25V50M25 37.5H50' },
    tile: { base: '#edf2ef', joint: '#c9d8d5', size: [50, 50], d: 'M0 0H50M0 0V50' },
    checker: { base: '#f4f0e5', joint: '#e2dccd', size: [50, 50], d: '', fill: 'M0 0H25V25H0ZM25 25H50V50H25Z' },
    stone: { base: '#e4e0d5', joint: '#c5bfae', size: [200, 100], d: 'M0 0H200M0 50H200M70 0V50M150 0V50M30 50V100M110 50V100M180 50V100' },
    concrete: { base: '#dcddd9', joint: '#c3c6c2', size: [100, 100], d: 'M0 100L100 0M12 30h1M62 14h1M80 66h1M34 78h1M48 46h1' },
    pool: { base: '#bfe0e6', joint: '#8fc3cf', size: [100, 50], d: 'M0 14q12.5 -9 25 0t25 0t25 0t25 0M-25 39q12.5 -9 25 0t25 0t25 0t25 0t25 0' },
    grass: { base: '#d3dfb8', joint: '#a3b880', size: [100, 100], d: 'M18 30l-4 -10M18 30v-13M18 30l4 -10M68 74l-4 -10M68 74v-13M68 74l4 -10M80 22l-3 -7M80 22l3 -7M34 84l-3 -7M34 84l3 -7' },
    red: { base: '#ecc7ba', joint: '#dba594', size: [50, 50], d: 'M25 8L42 25L25 42L8 25Z M25 20L30 25L25 30L20 25Z' },
    green: { base: '#cddbc1', joint: '#adc39d', size: [50, 50], d: 'M0 0L50 50M50 0L0 50' },
    blue: { base: '#c9d8e3', joint: '#a6bdce', size: [50, 50], d: 'M25 25m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0' },
    plum: { base: '#e2ccd6', joint: '#cba9b9', size: [34, 50], d: 'M0 0V50M17 0V50' },
  };
  const laid = $derived([...new Set(scene.rooms.map((room) => room.floor))]);
</script>

<svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
  <defs>
    {#each laid as name (name)}
      {@const floor = FLOORS[name] ?? FLOORS.wood}
      <pattern id={`${uid}-${name}`} width={floor.size[0]} height={floor.size[1]} patternUnits="userSpaceOnUse">
        <rect width={floor.size[0]} height={floor.size[1]} fill={floor.base} />
        {#if floor.fill}<path d={floor.fill} fill={floor.joint} />{/if}
        <path d={floor.d} fill="none" stroke={floor.joint} stroke-width="2.2" stroke-linecap="round" />
      </pattern>
    {/each}
    <clipPath id={`${uid}-house`}><rect width={size} height={size} /></clipPath>
  </defs>
  {#each rooms as d, i (i)}<path {d} fill={`url(#${uid}-${scene.rooms[i].floor})`} />{/each}
  <path class="squares" d={squareLines(scene)} />
  <!-- The light comes from the top left: a wall's shade falls right and down, inside the house. -->
  <g clip-path={`url(#${uid}-house)`}>
    <path class="shade" d={inner} transform="translate(7 8)" />
    <path class="shade" d={`M0 0H${size}M0 0V${size}`} transform="translate(9 10)" />
  </g>
  <path class="wall" d={inner} />
  <rect class="outer" width={size} height={size} />
  {#each glass as pane, i (i)}
    <g transform={`translate(${pane.x} ${pane.y})${pane.upright ? ' rotate(90)' : ''}`}>
      <rect class="pane" x="0" y="-6.5" width={pane.length} height="13" />
      <path class="sash" d={`M0 0H${pane.length}M${pane.length / 2} -6.5V6.5`} />
    </g>
  {/each}
</svg>

<style>
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
  }

  .squares {
    fill: none;
    stroke: var(--ink);
    stroke-width: 1.8;
    stroke-dasharray: 2 6;
    stroke-linecap: round;
    opacity: 0.5;
  }

  .shade {
    fill: none;
    stroke: var(--ink);
    stroke-width: 11;
    stroke-linecap: square;
    opacity: 0.11;
  }

  .wall {
    fill: none;
    stroke: var(--ink);
    stroke-width: 8.5;
    stroke-linecap: square;
  }

  .outer {
    fill: none;
    stroke: var(--ink);
    stroke-width: 13;
    stroke-linejoin: miter;
  }

  .pane {
    fill: #dcebee;
    stroke: var(--ink);
    stroke-width: 2.6;
  }

  .sash {
    stroke: var(--ink);
    stroke-width: 1.8;
  }
</style>
