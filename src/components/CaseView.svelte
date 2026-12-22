<!--
  One case, start to finish. On a phone it's one screen that doesn't scroll: the plan as wide as the
  page, and everybody with their statements under it (People.svelte). On a laptop they stand side by
  side.
-->
<script lang="ts">
  import Plan from './Plan.svelte';
  import People from './People.svelte';
  import Accuse from './Accuse.svelte';
  import CaseMenu from './CaseMenu.svelte';
  import LeaveDialog from './LeaveDialog.svelte';
  import Icon from './Icon.svelte';
  import { canUndo, game, playAgain, saveGame, theCase, theScene, toggleNotes, undo, unsaved } from '../lib/game.svelte';
  import { goHome } from '../lib/leave.svelte';
  import { toast } from '../../vendor/ewo/elements/toaster.js';
  import { difficultyName, t, type Lang } from '../lib/i18n';

  let { lang }: { lang: Lang } = $props();

  let accusing = $state(false);
  let menu = $state(false);

  const kase = $derived(theCase());
  const scene = $derived(theScene());

  /** A fresh line-up each time, never the verdict from the last wrong name. */
  function openLineup() {
    game.accused = null;
    accusing = true;
  }

  function save() {
    toast(t(lang, saveGame() ? 'saved' : 'notSaved'), { tone: 'neutral', duration: 1800 });
  }
</script>

{#if kase && scene}
  <div class="sheet case">
    <header class="head">
      <button class="plain tool" onclick={goHome} aria-label={t(lang, 'back')}><Icon name="back" /></button>
      <div class="ttl">
        <b class="lettered">{scene.name}</b>
        <span>{game.closed ? t(lang, 'closed') : difficultyName(lang, kase.difficulty)}</span>
      </div>
      {#if !game.closed}
        <button class="plain tool" onclick={undo} disabled={!canUndo()} aria-label={t(lang, 'undo')}><Icon name="undo" /></button>
        <button
          class={['plain', 'tool', { on: game.notes }]}
          onclick={toggleNotes}
          aria-pressed={game.notes}
          aria-label={t(lang, 'notes')}><Icon name="pencil" /></button
        >
        <button class="plain tool" onclick={save} disabled={!unsaved()} aria-label={t(lang, 'save')}><Icon name="save" /></button>
      {/if}
      <button class="plain tool" onclick={() => (menu = true)} aria-label={t(lang, 'caseMenu')}><Icon name="more" /></button>
    </header>

    <div class="table">
      <div class="plan"><Plan {lang} /></div>
      <People {lang} onAccuse={openLineup} onAgain={playAgain} />
    </div>
  </div>

  {#if accusing}
    <Accuse {lang} onClose={() => (accusing = false)} />
  {/if}
  <CaseMenu {lang} bind:open={menu} />
  <LeaveDialog {lang} />
{/if}

<style>
  .case {
    padding-inline: 10px;
    padding-bottom: calc(8px + env(safe-area-inset-bottom));
  }

  .head {
    position: sticky;
    top: 0;
    z-index: 6;
    display: flex;
    align-items: center;
    margin: 0 -10px 5px;
    padding: calc(2px + env(safe-area-inset-top)) 5px 2px;
    background: var(--paper);
    border-bottom: 1.5px solid var(--ink);
    /* The bar runs edge to edge, the way the sheet's own frame would. */
    box-shadow: 0 0 0 100vmax var(--paper);
    clip-path: inset(0 -100vmax);
  }

  .tool {
    flex: 0 0 auto;
    width: 40px;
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

  .ttl {
    flex: 1;
    min-width: 0;
    line-height: 1.2;
  }

  .ttl b {
    display: block;
    font-size: 14.5px;
    font-variation-settings: 'wdth' 82;
    letter-spacing: 0.01em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ttl span {
    font-size: 11px;
    color: var(--ink-2);
  }

  /* The plan gives way on a short screen (the browser's bars, a small phone), so the people below it
     stay in view; under 280 px its squares would be too small to hit, and the page scrolls instead. */
  .plan {
    width: min(100%, max(280px, calc(100svh - 288px)));
    margin: 0 auto;
  }

  @media (min-width: 860px) {
    .case {
      max-width: 1080px;
      padding-inline: 24px;
    }

    .head {
      margin-bottom: 18px;
      padding: 8px 5px;
    }

    .table {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 380px;
      gap: 28px;
      align-items: start;
    }

    .plan {
      width: min(100%, calc(100svh - 110px));
    }
  }
</style>
