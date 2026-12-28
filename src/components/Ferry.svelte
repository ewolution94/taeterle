<!-- The ferry from above: both ends alike, so it never has to turn round. Its bow points down; `across` lays it on its side. -->
<script lang="ts">
  let { across = false }: { across?: boolean } = $props();
</script>

<svg viewBox={across ? '0 0 104 40' : '0 0 40 104'} aria-hidden="true">
  <g transform={across ? 'translate(0 40) rotate(-90)' : undefined}>
    <path class="hull" d="M8 12Q20 -8 32 12L37 26V78L32 92Q20 112 8 92L3 78V26Z" />
    <path class="deck" d="M10.5 14Q20 -1 29.5 14L33.5 27V77L29.5 90Q20 105 10.5 90L6.5 77V27Z" />
    <path class="lane" d="M15 12V26M25 12V26M15 78V92M25 78V92" />
    <rect class="car a" x="11.5" y="15" width="6" height="9.5" rx="1.6" /><rect class="car b" x="22" y="17" width="6" height="9.5" rx="1.6" />
    <rect class="car b" x="11.5" y="79" width="6" height="9.5" rx="1.6" /><rect class="car c" x="22" y="81" width="6" height="9.5" rx="1.6" />
    <rect class="house" x="8" y="30" width="24" height="44" rx="3" />
    <path class="glass" d="M11 34H29M11 70H29" />
    <rect class="boat" x="1.6" y="42" width="4.6" height="12" rx="2.3" /><rect class="boat" x="33.8" y="42" width="4.6" height="12" rx="2.3" />
    <rect class="funnel" x="14.5" y="45" width="11" height="14" rx="4" /><path class="band" d="M14.5 52H25.5" />
  </g>
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
    stroke: var(--ink);
    stroke-width: 1.1;
    stroke-linejoin: round;
    stroke-linecap: round;
  }

  .hull {
    fill: var(--blue);
  }

  .deck {
    fill: #d9d5c9;
  }

  .lane {
    fill: none;
    stroke: #fff;
    stroke-width: 0.8;
    stroke-dasharray: 2 2.4;
  }

  .car {
    stroke-width: 0.8;
  }

  .a {
    fill: #e3bb55;
  }

  .b {
    fill: #fdfbf5;
  }

  .c {
    fill: #86a366;
  }

  .house {
    fill: #fdfbf5;
  }

  .glass {
    fill: none;
    stroke: #6fa0bd;
    stroke-width: 2.6;
  }

  .boat {
    fill: #ec8f45;
    stroke-width: 0.8;
  }

  .funnel {
    fill: var(--red);
  }

  .band {
    stroke: #fff;
    stroke-width: 2.4;
  }
</style>
