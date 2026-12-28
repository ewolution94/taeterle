<!--
  How to play, as full-screen pages: Folio's <ewo-guide> brings the frame (swipe, the dots, Back and
  Next, Done), like the family's other games. The pages play one small case from the body to the name
  (shared/practice.mjs), drawn with the game's own plan and cards. Opens once on a device's first
  visit (Home), and from every "?".
-->
<script lang="ts">
  import Face from './Face.svelte';
  import Glyph from './Glyph.svelte';
  import Icon from './Icon.svelte';
  import Mini from './Mini.svelte';
  import { SEATS } from '../../shared/clues.mjs';
  import { practice, practiceCase } from '../../shared/practice.mjs';
  import { t, type Lang } from '../lib/i18n';

  let { open = $bindable(false), lang }: { open?: boolean; lang: Lang } = $props();

  // Drawn the first time it opens, and kept: the way out needs the pages.
  let shown = $state(false);
  let page = $state(0);
  $effect(() => {
    if (!open) return;
    shown = true;
    page = 0;
  });
  const close = () => (open = false);

  const [PIERRE, NADIA, COSTA, DELPHINE] = [0, 1, 2, 3];
  const at = practiceCase.solution;
  const face = (who: number) => practice.cast[who].face;
  const pierre = { who: PIERRE, cell: at[PIERRE] };
  const TITLES = ['guide1', 'guide2', 'guide3', 'guide4', 'guide5', 'guide6', 'guide7'] as const;
  const TEXTS = ['guide1Text', 'guide2Text', 'guide3Text', 'guide4Text', 'guide5Text', 'guide6Text', 'guide7Text'] as const;
</script>

{#snippet card(who: number, icon: string, before: string, noun: string, picked = false)}
  <div class={['card', { picked }]}>
    <span class="mug"><Face face={face(who)} /></span>
    <span><b class="lettered">{practice.cast[who].name.split(' ')[0]}</b><span class="line">{before} <i><Glyph name={icon} line={1.5} size={18} /></i>{noun}</span></span>
  </div>
{/snippet}

{#snippet tile(icon: string, floor: string, no: boolean, wait: number)}
  <span class={['tile', { no }]} style:background={floor}>
    <Glyph name={icon} size={24} />
    {#if no}<b class="step" style:--wait={`${wait}ms`}>✕</b>{/if}
  </span>
{/snippet}

<ewo-guide
  {open}
  label={t(lang, 'howTo')}
  next-label={t(lang, 'guideNext')}
  back-label={t(lang, 'guideBack')}
  skip-label={t(lang, 'guideSkip')}
  done-label={t(lang, 'guideDone')}
  oncancel={close}
  onclose={close}
  onpage={(event) => (page = event.detail.index)}
>
  {#if shown}
    {#each TITLES as title, i (title)}
      <section class={['page', { on: page === i }]}>
        <div class="stage" aria-hidden="true">
          {#if i === 0}
            <div class="art tall">
              <Mini {lang} red={1} people={[pierre]} />
              <div class="suspects">
                {#each [NADIA, COSTA, DELPHINE] as who, k (who)}<span class="who step" style:--wait={`${250 + k * 170}ms`}><Face face={face(who)} /><b>?</b></span>{/each}
              </div>
            </div>
          {:else if i === 1}
            <div class="art">
              <Mini {lang} people={[pierre]} marks={[6, 5, 3, 11].map((cell, k) => ({ cell, wait: 350 + k * 200 }))}>
                <i class="band across step" style:--wait="150ms"></i>
                <i class="band down step" style:--wait="150ms"></i>
              </Mini>
            </div>
          {:else if i === 2}
            <div class="art tall">
              <Mini {lang} marks={[{ cell: 0, ok: true, wait: 300 }, { cell: 5, ok: true, wait: 500 }, { cell: 1, wait: 850 }, { cell: 9, wait: 1050 }, { cell: 8, wait: 1250 }]} />
              {@render card(NADIA, 'stove', lang === 'de' ? 'neben dem' : 'beside the', lang === 'de' ? 'Herd' : 'stove')}
            </div>
          {:else if i === 3}
            <div class="art tall">
              <Mini {lang} lit={[{ cell: 0, wait: 550 }]} people={[pierre, { who: NADIA, cell: at[NADIA], wait: 1750 }]} />
              {@render card(NADIA, 'stove', lang === 'de' ? 'neben dem' : 'beside the', lang === 'de' ? 'Herd' : 'stove', true)}
              <i class="finger tap"></i>
            </div>
          {:else if i === 4}
            <div class="furniture">
              <div class="set">
                <b class="lettered">{t(lang, 'guideNobody')}</b>
                <div class="tiles">
                  {@render tile('table', '#ecc7ba', true, 300)}
                  {@render tile('stove', '#edf2ef', true, 420)}
                  {@render tile('plant', '#d3dfb8', true, 540)}
                  {@render tile('piano', '#e6cda2', true, 660)}
                </div>
              </div>
              <div class="set">
                <b class="lettered">{t(lang, 'guideSomebody')}</b>
                <div class="tiles">
                  {#each ['chair', 'armchair', 'bench', 'lounger', 'rug', 'towel'] as const as seat (seat)}{@render tile(SEATS[seat].icon, '#e6cda2', false, 0)}{/each}
                  <!-- Somebody on one of them, at the foot of the bed: a tile of their own looked like one more thing. -->
                  <span class="tile bed"><Glyph name="cot" lies="across" size={24} /><span class="ph step" style:--wait="800ms"><Face face={face(COSTA)} /></span></span>
                </div>
              </div>
            </div>
          {:else if i === 5}
            <div class="art">
              <Mini
                {lang}
                drawing
                people={[pierre, { who: NADIA, cell: at[NADIA] }]}
                names={[{ cell: 10, text: 'De Co', wait: 200 }, { cell: 13, text: 'De', wait: 400 }]}
                marks={[1, 2, 3].map((cell, k) => ({ cell, wait: 1000 + k * 260 }))}
              >
                <i class="finger draw"></i>
              </Mini>
              <span class="pen step" style:--wait="0ms"><Icon name="pencil" size={24} /></span>
            </div>
          {:else}
            <div class="art tall">
              <Mini
                {lang}
                red={1}
                people={[pierre, { who: NADIA, cell: at[NADIA] }, { who: DELPHINE, cell: at[DELPHINE], wait: 200 }, { who: COSTA, cell: at[COSTA], wait: 450, killer: true }]}
              />
              <span class="accuse">{t(lang, 'accuse')}</span>
            </div>
          {/if}
        </div>
        <div class="words">
          <h2>{t(lang, title)}</h2>
          <p>{t(lang, TEXTS[i])}</p>
        </div>
      </section>
    {/each}
  {/if}
</ewo-guide>

<style>
  /* Drafting paper to the edges: the guide is one more sheet of the plan. */
  ewo-guide {
    --ewo-guide-bg:
      linear-gradient(rgb(47 93 124 / 0.09) 1px, transparent 1px) 0 0 / 22px 22px,
      linear-gradient(90deg, rgb(47 93 124 / 0.09) 1px, transparent 1px) 0 0 / 22px 22px,
      var(--paper);
    --ewo-guide-fg: var(--ink);
    --ewo-guide-fg-2: var(--ink-2);
    --ewo-guide-accent: var(--ink);
    --ewo-guide-accent-ink: var(--paper);
    --ewo-guide-dot: rgb(25 29 34 / 0.28);
    --ewo-guide-dot-on: var(--red);
  }

  ewo-guide::part(next) {
    min-width: 116px;
    border-radius: 4px;
    font: 650 13px/1 'Archivo', sans-serif;
    font-variation-settings: 'wdth' 88;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }

  .page {
    display: grid;
    grid-template-rows: minmax(210px, 1fr) auto;
    gap: 18px;
    padding: 4px 20px 10px;
  }

  /* The picture gets whatever the words leave; the plan is as large as fits it either way. */
  .stage {
    container-type: size;
    display: grid;
    place-items: center;
    min-height: 0;
  }

  .art {
    position: relative;
    width: min(100cqw, 100cqh - 4px, 440px);
    display: grid;
    grid-template-columns: 100%;
    justify-items: center;
    gap: 14px;
  }

  .art.tall {
    width: min(100cqw, 100cqh - 82px, 440px);
  }

  .words {
    display: grid;
    gap: 8px;
    max-width: 440px;
    width: 100%;
    margin: 0 auto;
    text-align: center;
    /* Room for the longest text, so the picture is the same size on every page. */
    min-height: 152px;
    align-content: start;
  }

  h2 {
    margin: 0;
    font-family: 'Archivo', var(--ewo-sans);
    font-variation-settings: 'wdth' 88;
    font-size: 24px;
    font-weight: 700;
    line-height: 1.15;
    text-wrap: balance;
  }

  p {
    margin: 0;
    font-size: 15.5px;
    line-height: 1.45;
    color: var(--ink-2);
    text-wrap: pretty;
  }

  /* What comes one after the other waits for its page to be the one on show. */
  .page :global(.step) {
    opacity: 0;
  }

  .page.on :global(.step) {
    animation: turn-up 300ms cubic-bezier(0.2, 1.4, 0.5, 1) var(--wait, 0ms) both;
  }

  @keyframes -global-turn-up {
    from {
      opacity: 0;
      transform: scale(0.6);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  .suspects {
    display: flex;
    gap: 22px;
    height: 62px;
    align-items: center;
  }

  .who {
    position: relative;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    filter: drop-shadow(1px 3px 3px rgb(25 29 34 / 0.3));
  }

  .who b {
    position: absolute;
    right: -7px;
    top: -5px;
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: var(--red);
    color: #fff;
    font-size: 15px;
    line-height: 1;
  }

  .band {
    position: absolute;
    background: rgb(173 51 32 / 0.17);
  }

  .band.across {
    left: 0;
    right: 0;
    top: 25%;
    height: 25%;
  }

  .band.down {
    top: 0;
    bottom: 0;
    left: 75%;
    width: 25%;
  }

  .card {
    display: flex;
    align-items: center;
    gap: 12px;
    height: 62px;
    padding: 0 18px 0 9px;
    background: var(--sheet);
    border: 1.3px solid var(--ink);
    border-radius: 5px;
    box-shadow: 0 4px 10px -4px rgb(25 29 34 / 0.4);
  }

  .card .mug {
    width: 44px;
    height: 44px;
    line-height: 0;
  }

  .card b {
    display: block;
    font-size: 13px;
    line-height: 1.35;
  }

  .card .line {
    font-family: 'Archivo', var(--ewo-sans);
    font-variation-settings: 'wdth' 84;
    font-size: 16px;
    font-weight: 500;
    line-height: 1.25;
    white-space: nowrap;
  }

  .card i :global(svg) {
    vertical-align: -0.24em;
    margin-right: 4px;
  }

  .on .card.picked {
    animation: pick 200ms ease-out 450ms both;
  }

  @keyframes pick {
    to {
      background: #ffe48f;
      box-shadow: 0 0 0 1.5px var(--ink);
    }
  }

  /* A fingertip: down on the card, over to the square. */
  .finger {
    position: absolute;
    z-index: 3;
    width: 38px;
    height: 38px;
    margin: -19px;
    border-radius: 50%;
    background: rgb(25 29 34 / 0.42);
    border: 2px solid #fff;
    opacity: 0;
    pointer-events: none;
  }

  .finger.tap {
    left: 50%;
    bottom: 31px;
    margin-bottom: -19px;
  }

  .on .finger.tap {
    animation: tap-card 1900ms ease-in-out 100ms;
  }

  /* From the card's middle to the first square: the plan is as wide as the picture. */
  @keyframes tap-card {
    0% {
      opacity: 0;
      transform: scale(1.5);
    }
    15% {
      opacity: 1;
      transform: scale(1);
    }
    22% {
      transform: scale(0.8);
    }
    34% {
      opacity: 1;
      transform: none;
    }
    74% {
      opacity: 1;
      transform: translate(calc(min(100cqw, 100cqh - 82px, 440px) * -0.33), calc(min(100cqw, 100cqh - 82px, 440px) * -0.98)) scale(1);
    }
    82% {
      opacity: 1;
      transform: translate(calc(min(100cqw, 100cqh - 82px, 440px) * -0.33), calc(min(100cqw, 100cqh - 82px, 440px) * -0.98)) scale(0.8);
    }
    100% {
      opacity: 0;
      transform: translate(calc(min(100cqw, 100cqh - 82px, 440px) * -0.33), calc(min(100cqw, 100cqh - 82px, 440px) * -0.98)) scale(1.3);
    }
  }

  .finger.draw {
    left: 37.5%;
    top: 12.5%;
  }

  .on .finger.draw {
    animation: draw-row 1300ms ease-in-out 750ms;
  }

  @keyframes draw-row {
    0% {
      opacity: 0;
    }
    18% {
      opacity: 1;
      transform: none;
    }
    80% {
      opacity: 1;
      transform: translateX(50cqw);
    }
    100% {
      opacity: 0;
      transform: translateX(50cqw) scale(1.3);
    }
  }

  .pen {
    position: absolute;
    right: -8px;
    bottom: -8px;
    display: grid;
    place-items: center;
    width: 54px;
    height: 54px;
    border-radius: 50%;
    background: var(--blue);
    color: #fff;
    border: 3px solid var(--paper);
  }

  .accuse {
    display: grid;
    place-items: center;
    height: 54px;
    padding: 0 34px;
    border-radius: 4px;
    background: var(--red);
    color: #fff;
    font: 650 15px/1 'Archivo', sans-serif;
    font-variation-settings: 'wdth' 88;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }

  .on .accuse {
    animation: ready 420ms cubic-bezier(0.2, 1.5, 0.5, 1) 850ms backwards;
  }

  @keyframes ready {
    from {
      opacity: 0;
      transform: scale(0.85);
    }
  }

  /* Four squares across, like a strip cut out of a plan. */
  .furniture {
    --tile: min(21cqw, 15.5cqh, 88px);
    display: grid;
    gap: calc(var(--tile) * 0.28);
  }

  .set {
    display: grid;
    gap: 8px;
  }

  .set > b {
    font-size: 13px;
    color: var(--ink-2);
  }

  .tiles {
    display: grid;
    grid-template-columns: repeat(4, var(--tile));
    border: 3px solid var(--ink);
    width: fit-content;
  }

  .tile {
    position: relative;
    display: grid;
    place-items: center;
    height: var(--tile);
    border: 0.75px dashed rgb(25 29 34 / 0.5);
    background: #e6cda2;
  }

  .tile :global(svg) {
    width: 84%;
    height: 84%;
  }

  .tile.no b {
    position: absolute;
    right: 4%;
    top: 4%;
    display: grid;
    place-items: center;
    width: 36%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--red);
    color: #fff;
    font-size: calc(var(--tile) * 0.24);
    line-height: 1;
  }

  .tile.bed {
    grid-column: span 2;
    background: #cddbc1;
  }

  .tile.bed :global(svg) {
    width: 90%;
    height: 90%;
  }

  .tile .ph {
    position: absolute;
    right: 9.5%;
    width: 31%;
    aspect-ratio: 1;
    border-radius: 50%;
  }

  .tile .ph :global(ewo-emblem) {
    display: block;
  }

  @media (max-height: 700px) {
    .page {
      gap: 12px;
    }

    h2 {
      font-size: 21px;
    }

    p {
      font-size: 14.5px;
    }

    .words {
      min-height: 134px;
      gap: 5px;
    }
  }

  /* A phone on its side: the words beside the picture, and the plan alone, or it'd be a stamp. */
  @media (max-height: 480px) {
    .art.tall {
      width: min(100cqw, 100cqh - 4px);
    }

    .art.tall :is(.suspects, .card, .accuse, .finger) {
      display: none;
    }

    .page {
      grid-template: minmax(0, 1fr) / minmax(0, 1fr) minmax(0, 1fr);
      gap: 20px;
      height: 100%;
    }

    .words {
      align-content: center;
      text-align: left;
      min-height: 0;
    }

    .furniture {
      --tile: min(21cqw, 19cqh);
      gap: 6px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .page.on :global(.step),
    .on .card.picked,
    .on .accuse {
      animation-delay: 0ms;
    }

    .finger {
      display: none;
    }
  }
</style>
