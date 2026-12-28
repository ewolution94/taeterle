<!--
  Where the ferry lies, on the town's map and on the island's: the pier, the ferry on its ropes and a line
  saying where it goes. While the season is closed a sign hangs there instead ("Soon").
-->
<script lang="ts">
  import Ferry from './Ferry.svelte';

  type Sheet = { w: number; h: number; ferry: { x: number; y: number; across: boolean }; pier: number[]; quay: number[] };
  let { sheet, text, sign = '', label, away = false, still = false, onsail }: {
    sheet: Sheet;
    text: string;
    sign?: string;
    label: string;
    /** The ferry has cast off: only the pier is left. */
    away?: boolean;
    still?: boolean;
    onsail: () => void;
  } = $props();

  const long = 104;
  const beam = 40;
  const w = $derived(sheet.ferry.across ? long : beam);
  const h = $derived(sheet.ferry.across ? beam : long);
  const [px, py, pw, ph] = $derived(sheet.pier);
  const upright = $derived(ph > pw);
  const planks = $derived(Array.from({ length: Math.floor((upright ? ph : pw) / 7) }, (_, i) => (upright ? `M${px} ${py + 7 * (i + 1)}h${pw}` : `M${px + 7 * (i + 1)} ${py}v${ph}`)).join(''));
  /** Two ropes from the ferry's side to the pier. */
  const ropes = $derived(
    sheet.ferry.across
      ? [-30, 30].map((d) => `M${sheet.ferry.x + d} ${sheet.ferry.y + 16}L${sheet.ferry.x + d * 1.3} ${py + 3}`).join('')
      : [-30, 30].map((d) => `M${sheet.ferry.x + (px > sheet.ferry.x ? 16 : -16)} ${sheet.ferry.y + d}L${px + pw / 2} ${sheet.ferry.y + d * 1.3}`).join(''),
  );
</script>

<svg class="quay" viewBox={`0 0 ${sheet.w} ${sheet.h}`} aria-hidden="true">
  <rect class="pier" x={px} y={py} width={pw} height={ph} rx="1" /><path class="planks" d={planks} />
  {#if !away}<path class="ropes" d={ropes} />{/if}
  <text x={sheet.quay[0]} y={sheet.quay[1]}>{text}</text>
</svg>
<button
  class={['plain', 'ferry', { away, still }]}
  data-ferry
  style:left={`${((sheet.ferry.x - w / 2) / sheet.w) * 100}%`}
  style:top={`${((sheet.ferry.y - h / 2) / sheet.h) * 100}%`}
  style:width={`${(w / sheet.w) * 100}%`}
  style:height={`${(h / sheet.h) * 100}%`}
  aria-label={label}
  onclick={onsail}
>
  <span class="boat"><Ferry across={sheet.ferry.across} /></span>
  {#if sign}<span class={['sign', 'lettered', { across: sheet.ferry.across }]}>{sign}</span>{/if}
</button>

<style>
  .quay {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
  }

  .pier {
    fill: #dcc497;
    stroke: var(--ink);
    stroke-width: 1.2;
  }

  .planks,
  .ropes {
    fill: none;
    stroke: var(--ink);
    stroke-width: 0.6;
  }

  .ropes {
    stroke-width: 0.9;
  }

  text {
    font-family: 'Archivo', var(--ewo-sans);
    font-size: 12.5px;
    font-weight: 700;
    font-variation-settings: 'wdth' 82;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    text-anchor: middle;
    fill: var(--ink);
    paint-order: stroke;
    stroke: var(--sea);
    stroke-width: 4;
    stroke-linejoin: round;
  }

  .ferry {
    position: absolute;
    border-radius: 12px;
  }

  /* A finger is wider than the ferry. */
  .ferry::before {
    content: '';
    position: absolute;
    inset: -8px -10px;
  }

  .ferry:focus-visible {
    outline: 2.5px solid var(--blue);
    outline-offset: 4px;
  }

  .away {
    visibility: hidden;
  }

  .boat {
    display: block;
    height: 100%;
    animation: ride 4.6s ease-in-out infinite alternate;
  }

  .still .boat {
    animation-play-state: paused;
  }

  @keyframes ride {
    from {
      transform: translate(-1px, -1.5px) rotate(-0.6deg);
    }
    to {
      transform: translate(1px, 2px) rotate(0.6deg);
    }
  }

  /* A board across the ferry: it isn't sailing yet. */
  .sign {
    position: absolute;
    left: 50%;
    top: 50%;
    translate: -50% -50%;
    rotate: -8deg;
    padding: 4px 9px 3px;
    border: 1.6px solid var(--ink);
    border-radius: 3px;
    background: #ffd748;
    color: var(--ink);
    font-size: 13px;
    letter-spacing: 0.04em;
    white-space: nowrap;
    box-shadow: 0 2px 5px -1px rgb(25 29 34 / 0.4);
  }

  @media (hover: hover) {
    .ferry:hover .boat {
      filter: brightness(1.06);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .boat {
      animation: none;
    }
  }
</style>
