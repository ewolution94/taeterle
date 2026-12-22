<!--
  One case, start to finish, on one screen that doesn't scroll: the plan and everybody with their
  statements (People.svelte), on the ground the building stands on. Upright screens stack them, wide
  ones put them side by side. Two lengths are worked out here from the screen: `--plan`, as large as
  it gets with cards of an ordinary size, and `--row`, one card's share of the rest, which sizes the
  text and the faces. The wordiest cases need more than that: stacked, the plan gives way for them;
  side by side, the short cards do.

  A large case (9×9) keeps its squares big enough to hit instead, and a short phone scrolls a little.
-->
<script lang="ts">
  import Ground from './Ground.svelte';
  import Plan from './Plan.svelte';
  import People from './People.svelte';
  import Accuse from './Accuse.svelte';
  import CaseMenu from './CaseMenu.svelte';
  import Help from './Help.svelte';
  import Extra from './Extra.svelte';
  import PencilSheet from './PencilSheet.svelte';
  import Ask from './Ask.svelte';
  import LeaveDialog from './LeaveDialog.svelte';
  import Icon from './Icon.svelte';
  import { canClear, canUndo, clearPlan, game, gotIt, pencilIsNew, playAgain, saveGame, theCase, theScene, toggleNotes, undo, unsaved } from '../lib/game.svelte';
  import { goHome, leave } from '../lib/leave.svelte';
  import { isLarge, sceneName } from '../../shared/scenes.mjs';
  import { toast } from '../../vendor/ewo/elements/toaster.js';
  import { difficultyName, t, type Lang } from '../lib/i18n';

  let { lang }: { lang: Lang } = $props();

  let accusing = $state(false);
  let menu = $state(false);
  let guide = $state(false);
  let help = $state(false);
  let clearing = $state(false);

  const kase = $derived(theCase());
  const scene = $derived(theScene());

  /** A fresh line-up each time, never the verdict from the last wrong name. */
  function openLineup() {
    game.accused = null;
    accusing = true;
  }

  function pencil() {
    toggleNotes();
    if (game.notes && pencilIsNew()) guide = true;
  }

  function save() {
    toast(t(lang, saveGame() ? 'saved' : 'notSaved'), { tone: 'neutral', duration: 1800 });
  }
</script>

{#if kase && scene}
  <Ground ground={scene.ground} still={menu || guide || help || accusing || clearing || leave.asking} />
  <div class={['case', { large: isLarge(scene) }]} style:--count={scene.cast.length + 1} style:--pairs={Math.ceil((scene.cast.length + 1) / 2)}>
    <header class="head">
      <button class="plain tool" onclick={goHome} aria-label={t(lang, 'back')}><Icon name="back" /></button>
      <div class="ttl">
        <b class="lettered">{sceneName(scene, lang)}</b>
        <span>{game.closed ? t(lang, 'closed') : difficultyName(lang, kase.difficulty)} · {(lang === 'de' ? scene.whenDe : scene.whenEn).split(' · ').at(-1)}</span>
      </div>
      {#if !game.closed}
        <button class="plain tool" onclick={undo} disabled={!canUndo()} title={t(lang, 'undo')} aria-label={t(lang, 'undo')}><Icon name="undo" /></button>
        <button class="plain tool" onclick={() => (clearing = true)} disabled={!canClear()} title={t(lang, 'clear')} aria-label={t(lang, 'clear')}><Icon name="restart" /></button>
        <button
          class={['plain', 'tool', { on: game.notes }]}
          onclick={pencil}
          aria-pressed={game.notes}
          title={t(lang, 'notes')}
          aria-label={t(lang, 'notes')}><Icon name="pencil" /></button
        >
        <button class="plain tool" onclick={save} disabled={!unsaved()} title={t(lang, 'save')} aria-label={t(lang, 'save')}><Icon name="save" /></button>
      {/if}
      <button class="plain tool asks" onclick={() => (help = true)} title={t(lang, 'howTo')} aria-label={t(lang, 'howTo')}><Icon name="help" /></button>
      <button class="plain tool" onclick={() => (menu = true)} title={t(lang, 'caseMenu')} aria-label={t(lang, 'caseMenu')}><Icon name="more" /></button>
    </header>

    <div class="table">
      <div class="slot"><div class="plan"><Plan {lang} /></div></div>
      <People {lang} onAccuse={openLineup} onAgain={playAgain} />
    </div>
  </div>

  {#if accusing && gotIt()}
    <Extra {lang} onClose={() => (accusing = false)} />
  {:else if accusing}
    <Accuse {lang} onClose={() => (accusing = false)} />
  {/if}
  <CaseMenu {lang} bind:open={menu} onHelp={() => (help = true)} />
  <Help {lang} bind:open={help} />
  <PencilSheet {lang} bind:open={guide} />
  {#if clearing}
    <Ask title={t(lang, 'clearTitle')} body={t(lang, 'clearBody')} onstay={() => (clearing = false)}>
      <button
        class="ruled primary"
        onclick={() => {
          clearPlan();
          clearing = false;
        }}>{t(lang, 'clear')}</button
      >
      <button class="ruled quiet" onclick={() => (clearing = false)}>{t(lang, 'leaveStay')}</button>
    </Ask>
  {/if}
  <LeaveDialog {lang} />
{/if}

<style>
  .case {
    /* The screen as it is, the browser's bars in or out. A case that fits never scrolls, so they stay put. */
    --screen: 100dvh;
    --head: calc(48px + env(safe-area-inset-top));
    --edge: 8px;
    --gap: 6px;
    --rows: var(--pairs);
    /* What a card needs at least; the plan gives way for it on a short screen. Under `--least`
       its squares would be too small to hit, and the page scrolls instead. */
    --low: 49px;
    --least: 290px;
    /* Everything above, between and below that isn't plan or card. */
    --air: calc(25px + env(safe-area-inset-bottom));
    --plan: min(100vw - 2 * var(--edge), max(var(--least), var(--screen) - var(--head) - var(--rows) * (var(--low) + var(--gap)) - var(--air)));
    --row: clamp(var(--low), (var(--screen) - var(--head) - var(--plan) - var(--air)) / var(--rows) - var(--gap), 112px);
    min-height: var(--screen);
  }

  /* Nine squares of 38 px and the plan's rim. */
  .case.large {
    --least: 374px;
  }

  .head {
    position: sticky;
    top: 0;
    z-index: 6;
    display: flex;
    align-items: center;
    height: var(--head);
    padding: env(safe-area-inset-top) max(5px, env(safe-area-inset-right)) 0 max(5px, env(safe-area-inset-left));
    background: var(--paper);
    border-bottom: 1.5px solid var(--ink);
  }

  .tool {
    flex: 0 0 auto;
    width: 36px;
    height: 42px;
    display: grid;
    place-items: center;
    border-radius: 4px;
    color: var(--ink);
  }

  .tool:disabled {
    opacity: 0.28;
    cursor: default;
  }

  .tool.on {
    height: 34px;
    background: var(--blue);
    color: #fff;
  }

  /* On a phone the title needs the room; the case menu leads to the rules there. */
  .asks {
    display: none;
  }

  .ttl {
    flex: 1;
    min-width: 0;
    line-height: 1.2;
  }

  .ttl b {
    display: block;
    font-size: 14px;
    font-variation-settings: 'wdth' 74;
    letter-spacing: 0;
  }

  .ttl :is(b, span) {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ttl span {
    display: block;
    font-size: 11.5px;
    color: var(--ink-2);
  }

  @media (max-width: 385px) {
    .ttl b {
      font-size: 13px;
      font-variation-settings: 'wdth' 64;
    }
  }

  .table {
    display: flex;
    flex-direction: column;
    min-height: calc(var(--screen) - var(--head));
    gap: 8px;
    padding: 8px var(--edge) calc(8px + env(safe-area-inset-bottom));
  }

  /* Takes all the height the cards leave, up to the screen's width; the plan is the largest square in it. */
  .slot {
    flex: 1000 1 0;
    min-height: min(100vw - 2 * var(--edge), var(--least) - 10px);
    max-height: min(calc(100vw - 2 * var(--edge)), var(--plan));
    container-type: size;
    display: grid;
    place-items: center;
  }

  .plan {
    container-type: inline-size;
    width: min(100cqw, 100cqh);
    animation: enter 340ms cubic-bezier(0.2, 0.9, 0.3, 1) backwards;
  }

  /* Stepping closer, from the building on the map to the plan of it. */
  @keyframes enter {
    from {
      opacity: 0;
      transform: scale(0.9);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .plan {
      animation: none;
    }
  }

  /* A tablet held upright: larger cards, and the plan a little smaller for them. */
  @media (min-width: 600px) {
    .case {
      --edge: 18px;
      --gap: 9px;
      --low: 74px;
      --air: calc(38px + env(safe-area-inset-bottom));
    }

    .table {
      gap: 14px;
      padding-top: 14px;
    }

    .tool {
      width: 48px;
    }

    .asks {
      display: grid;
    }

    .ttl b {
      font-size: 17px;
      font-variation-settings: 'wdth' 82;
      letter-spacing: 0.01em;
    }

    .ttl span {
      font-size: 13px;
    }
  }

  @media (min-width: 640px) and (min-aspect-ratio: 1/1) {
    .case {
      --head: calc(56px + env(safe-area-inset-top));
      --rows: var(--count);
      --low: 48px;
      --plan: min(var(--screen) - var(--head) - 28px - env(safe-area-inset-bottom), 100vw - 356px);
      --row: clamp(var(--low), var(--plan) / var(--rows) - var(--gap), 124px);
      --side: 640px;
      --gutter: clamp(14px, 2.4vw, 44px);
      /* What's left on either side of plan and cards; only the ground and the header's line go there. */
      --beside: calc((100% - var(--plan) - var(--gutter) - var(--side)) / 2);
    }

    /* The buttons end where the plan and the cards do. 17px is the air inside a button. */
    .head {
      padding-inline: max(5px, env(safe-area-inset-left), var(--beside) - 17px)
        max(5px, env(safe-area-inset-right), var(--beside) - 17px);
    }

    .slot {
      min-height: 0;
      height: var(--plan);
      max-height: none;
    }

    .table {
      display: grid;
      grid-template-columns: var(--plan) minmax(0, var(--side));
      justify-content: center;
      align-items: center;
      gap: var(--gutter);
      padding-block: 14px calc(14px + env(safe-area-inset-bottom));
      padding-inline: max(var(--edge), env(safe-area-inset-left)) max(var(--edge), env(safe-area-inset-right));
    }
  }

  /* A phone on its side: no height to give away, so the cards stand two by two. */
  @media (min-width: 640px) and (min-aspect-ratio: 1/1) and (max-height: 560px) {
    .case {
      --head: calc(44px + env(safe-area-inset-top));
      --edge: 12px;
      --gap: 6px;
      --rows: var(--pairs);
      --low: 46px;
      --plan: min(var(--screen) - var(--head) - 14px - env(safe-area-inset-bottom), 100vw - 356px);
    }

    .table {
      padding-block: 7px calc(7px + env(safe-area-inset-bottom));
    }

    .ttl b {
      font-size: 14.5px;
    }

    .ttl span {
      font-size: 11.5px;
    }
  }
</style>
