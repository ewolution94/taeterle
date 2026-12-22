<!--
  The front of the file: the town, drawn as an architect's site plan. The title block sits in the
  corner of the sheet, today's case and the last one left open wait at the thumb, and a building
  opens its thirty cases (SceneSheet).
-->
<script lang="ts">
  import Face from './Face.svelte';
  import Help from './Help.svelte';
  import Icon from './Icon.svelte';
  import SceneSheet from './SceneSheet.svelte';
  import Town from './Town.svelte';
  import { game, isSolved, openCases, solvedCount, todaysCase, type Case } from '../lib/game.svelte';
  import { enter } from '../lib/leave.svelte';
  import { sceneById, sceneName, scenes } from '../../shared/scenes.mjs';
  import { difficultyName, t, type Lang } from '../lib/i18n';

  let { lang, still = false, onSettings }: { lang: Lang; still?: boolean; onSettings: () => void } = $props();

  const today = $derived(todaysCase());
  const todayDone = $derived(!!today && isSolved(today.id));
  const left = $derived(openCases());
  const todayLeft = $derived(left.find((o) => o.kase.id === today?.id));
  /** The latest case left open, today's aside: that one has its own button. */
  const other = $derived(left.find((o) => o.kase.id !== today?.id));
  const total = $derived(game.shelf?.cases.length ?? 0);
  const openIn = $derived(new Set(left.filter((o) => o.kase.id !== today?.id).map((o) => o.kase.scene)));
  const counts = $derived(
    Object.fromEntries(
      scenes.map((scene: { id: string }) => {
        const list = (game.shelf?.cases ?? []).filter((k) => k.scene === scene.id);
        return [scene.id, { done: list.filter((k) => isSolved(k.id)).length, total: list.length }];
      }),
    ),
  );

  let picked = $state<string | null>(null);
  let sheet = $state(false);
  let help = $state(false);

  const victimOf = (kase: Case) => sceneById(kase.scene).cast[kase.victim];
</script>

{#snippet file(kase: Case, over: string, under: string)}
  <span class="mug"><Face face={victimOf(kase).face} size={42} victim /></span>
  <span class="words">
    <small>{over}</small>
    <b class="lettered">{sceneName(sceneById(kase.scene), lang)}</b>
    <small>{under}</small>
  </span>
  <span class="arrow" aria-hidden="true">→</span>
{/snippet}

<div class="home">
  <div class="top" aria-hidden="true"></div>
  <header>
    <div class="block">
      <b class="lettered">Täterle</b>
      <span>{solvedCount() ? t(lang, 'solvedOf', { n: solvedCount(), total }) : t(lang, 'tagline')}</span>
    </div>
    <button class="plain help" onclick={() => (help = true)} title={t(lang, 'howTo')} aria-label={t(lang, 'howTo')}><Icon name="help" /></button>
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -- the element's own <button> inside makes Enter and Space click -->
    <ewo-settings-button onclick={onSettings} aria-label={t(lang, 'settings')}></ewo-settings-button>
  </header>

  <main>
    <Town
      {lang}
      {today}
      {todayDone}
      {counts}
      {openIn}
      still={still || sheet || help}
      onpick={(id) => {
        picked = id;
        sheet = true;
      }}
    />
  </main>

  <div class="dock">
    {#if other}
      <button
        class="plain left"
        onclick={() => enter(other.kase.id)}
        aria-label={`${sceneName(sceneById(other.kase.scene), lang)}, ${t(lang, 'leftOpen', { n: other.placed, total: other.total })}`}
      >
        {@render file(other.kase, t(lang, 'leftOpen', { n: other.placed, total: other.total }), difficultyName(lang, other.kase.difficulty))}
        <span class="short mono" aria-hidden="true">{other.placed}/{other.total}</span>
      </button>
    {/if}
    {#if today}
      <button class={['plain', 'daily', { done: todayDone }]} onclick={() => enter(today.id)}>
        {@render file(
          today,
          todayDone ? t(lang, 'todaySolved') : `${t(lang, 'caseOfTheDay')} · ${difficultyName(lang, today.difficulty)}`,
          todayDone
            ? t(lang, 'tomorrow')
            : todayLeft
              ? t(lang, 'placed', { n: todayLeft.placed, total: todayLeft.total })
              : t(lang, 'whoWith', { name: victimOf(today).name.split(' ')[0] }),
        )}
      </button>
    {/if}
  </div>
</div>

<Help {lang} bind:open={help} />
<SceneSheet bind:open={sheet} id={picked} {lang} />

<style>
  .home {
    position: relative;
    min-height: 100dvh;
    overflow: clip;
  }

  /* Installed on an iPhone, iOS blurs whatever reaches the top edge, the title and the icons with it,
     unless a bar of one solid colour spans that edge (learnings/ios-and-webkit.md). This is the bar, as
     low as the header's own margin; under it the map fades out behind the title instead. */
  .top {
    display: none;
  }

  @media (hover: none) {
    .top {
      display: block;
      position: fixed;
      z-index: 2;
      inset: 0 0 auto;
      height: calc(12px + env(safe-area-inset-top));
      background-color: var(--paper);
    }

    .top::after {
      content: '';
      position: absolute;
      inset: 100% 0 auto;
      height: 56px;
      background: linear-gradient(var(--paper), transparent);
      pointer-events: none;
    }
  }

  header {
    position: sticky;
    top: 0;
    z-index: 3;
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: calc(12px + env(safe-area-inset-top)) 12px 4px 14px;
    pointer-events: none;
  }

  header > * {
    pointer-events: auto;
  }

  .block {
    flex: 1;
    max-width: 420px;
    border: 1.6px solid var(--ink);
    border-radius: 4px;
    background: var(--paper);
    padding: 7px 11px 8px;
  }

  .block b {
    display: block;
    font-size: 21px;
    font-variation-settings: 'wdth' 90;
    letter-spacing: 0.04em;
    line-height: 1.1;
  }

  .block span {
    display: block;
    margin-top: 2px;
    font-size: 12px;
    color: var(--ink-2);
    line-height: 1.3;
  }

  .help {
    flex: none;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    margin-left: auto;
  }

  .help {
    color: var(--ink-2);
  }

  .help,
  ewo-settings-button {
    background: var(--paper);
    border-radius: 6px;
  }

  main {
    /* The last street clears the dock. */
    max-width: 560px;
    margin: 0 auto;
    padding-bottom: calc(84px + env(safe-area-inset-bottom));
  }

  .dock {
    position: fixed;
    z-index: 4;
    left: 50%;
    bottom: calc(10px + env(safe-area-inset-bottom));
    translate: -50%;
    display: flex;
    width: min(100% - 20px, 440px);
    border: 1.6px solid var(--ink);
    border-radius: 6px;
    overflow: hidden;
    background: var(--sheet);
    box-shadow: 0 8px 22px -8px rgb(25 29 34 / 0.45);
  }

  .dock button {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1;
    min-width: 0;
    min-height: 64px;
    padding: 8px 14px 8px 12px;
    text-align: left;
  }

  .dock button:focus-visible {
    outline: 2.5px solid var(--blue);
    outline-offset: -3px;
  }

  .mug {
    flex: none;
    display: grid;
  }

  .words {
    flex: 1;
    min-width: 0;
    display: grid;
    line-height: 1.25;
  }

  .words small {
    font-size: 12px;
    white-space: nowrap;
  }

  .words b {
    font-size: 14.5px;
    font-variation-settings: 'wdth' 80;
    letter-spacing: 0.01em;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .arrow {
    font-size: 19px;
  }

  .daily {
    background: var(--red);
    color: #fff;
  }

  .daily:not(.done) .mug :global(ewo-emblem) {
    box-shadow: 0 0 0 2px #fff;
  }

  .daily.done {
    background: none;
    color: inherit;
  }

  /* A phone has room for the face and how far it got; the rest is on the map, under the flag. */
  .dock .left {
    flex: none;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    padding: 5px 11px 4px;
    border-right: 1.6px solid var(--ink);
  }

  .left :is(.words, .arrow) {
    display: none;
  }

  .left .mug {
    zoom: 0.86;
  }

  .short {
    font-size: 12px;
    line-height: 1.2;
    color: var(--blue);
  }

  .left .arrow,
  .left small:first-child {
    color: var(--blue);
  }

  @media (max-width: 380px) {
    .dock .daily {
      gap: 9px;
      padding-inline: 10px;
    }

    .words b {
      font-size: 13.5px;
    }
  }

  /* The wide sheet, as big as it goes with the title and the dock still on screen. */
  @media (min-width: 900px) {
    /* On an ultra-wide screen the title and the settings end where the map does; its ground goes on. */
    header {
      padding-inline: max(14px, (100% - 1760px) / 2) max(12px, (100% - 1760px) / 2);
    }

    .dock {
      width: auto;
    }

    .dock :is(.left, .daily) {
      flex: none;
      flex-direction: row;
      justify-content: flex-start;
      width: 372px;
      gap: 12px;
      padding: 8px 14px 8px 12px;
    }

    .left .mug {
      zoom: 1;
    }

    .left :is(.words, .arrow) {
      display: grid;
    }

    .short {
      display: none;
    }

    main {
      max-width: max(880px, min(1760px, 100vw - 40px, calc((100svh - 154px) * 2.1429)));
      padding-bottom: 80px;
    }
  }
</style>
