<!--
  What a scene's plan is drawn on: every room with its own floor, the walls thick and in ink with a
  little shade at their feet, windows in the outside ones, and the lines between the squares. The
  floors stay pale, so a face, a name, a pencilled mark and a lit square all still read on them.
-->
<script lang="ts">
  import { FLOORS } from '../lib/floors';
  import { innerWalls, roomPaths, squareLines, windows } from '../../shared/floorplan.mjs';

  type Scene = { id: string; n: number; room: number[]; areas: { floor: string; closed?: boolean }[] };
  let { scene }: { scene: Scene } = $props();

  const uid = $props.id();
  const size = $derived(scene.n * 100);
  const inner = $derived(innerWalls(scene));
  const shore = $derived(innerWalls(scene, true));
  const rooms = $derived(roomPaths(scene) as string[]);
  const glass = $derived(windows(scene));

  const laid = $derived([...new Set(scene.areas.map((area) => area.floor))]);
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
  {#each rooms as d, i (i)}<path {d} fill={`url(#${uid}-${scene.areas[i].floor})`} />{/each}
  <path class="squares" d={squareLines(scene)} />
  <!-- The light comes from the top left: a wall's shade falls right and down, inside the house. -->
  <g clip-path={`url(#${uid}-house)`}>
    <path class="shade" d={inner} transform="translate(7 8)" />
    <path class="shade" d={`M0 0H${size}M0 0V${size}`} transform="translate(9 10)" />
  </g>
  {#if shore}<path class="foam" d={shore} /><path class="shore" d={shore} />{/if}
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
    stroke-width: 3;
    stroke-dasharray: 2.5 7.5;
    stroke-linecap: round;
    opacity: 0.62;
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

  /* Where the ground ends: a line of foam and the edge of the sand, no wall. */
  .foam {
    fill: none;
    stroke: #f8fbf9;
    stroke-width: 15;
    stroke-linejoin: round;
    stroke-linecap: round;
  }

  .shore {
    fill: none;
    stroke: var(--ink);
    stroke-width: 3.4;
    stroke-linejoin: round;
    stroke-linecap: round;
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
