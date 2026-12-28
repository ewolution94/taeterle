<!--
  The front of the file: the town, drawn as an architect's site plan. The title block sits in the
  corner of the sheet, one case waits at the thumb (the last one left open, else the next), and a building
  opens its thirty cases (SceneSheet).
-->
<script lang="ts">
  import { tick, untrack } from 'svelte';
  import { MediaQuery } from 'svelte/reactivity';
  import Face from './Face.svelte';
  import Icon from './Icon.svelte';
  import SceneSheet from './SceneSheet.svelte';
  import Town from './Town.svelte';
  import Island from './Island.svelte';
  import Ferry from './Ferry.svelte';
  import Welcome from './Welcome.svelte';
  import { casesHere, isSolved, nextCase, openCases, openIsland, solvedCount, solvedEver, victimIsGiven, type Case } from '../lib/game.svelte';
  import { enter, returned } from '../lib/leave.svelte';
  import { goTo, seasons } from '../lib/seasons.svelte';
  import { lockScroll } from '../../vendor/ewo/elements/scroll-lock.js';
  import { toast } from '../../vendor/ewo/elements/toaster.js';
  import { firstVisit } from '../../vendor/ewo/elements/guide.js';
  import { islandScenes, sceneById, sceneName, sceneOf, scenes } from '../../shared/scenes.mjs';
  import { difficultyName, t, type Lang } from '../lib/i18n';

  let { lang, still = false, onSettings, onHelp }: { lang: Lang; still?: boolean; onSettings: () => void; onHelp: () => void } = $props();

  // A device's first visit opens the guide, once; somebody with a case behind them knows how it goes.
  $effect(() => {
    if (firstVisit('taeterle:guide') && !untrack(() => solvedEver() || openCases().length)) onHelp();
  });

  const left = $derived(openCases());
  /** The one to play now: the latest left open, else the next. */
  const now = $derived(left[0]?.kase ?? nextCase());
  const total = $derived(casesHere().length);
  const openIn = $derived(new Set(left.slice(1).map((o) => o.kase.scene)));
  const counts = $derived(
    Object.fromEntries(
      [...scenes, ...islandScenes].map((scene: { id: string }) => {
        const list = casesHere().filter((k) => k.scene === scene.id);
        return [scene.id, { done: list.filter((k) => isSolved(k.id)).length, total: list.length }];
      }),
    ),
  );

  let picked = $state<string | null>(null);
  let sheet = $state(false);
  function onpick(id: string) {
    picked = id;
    sheet = true;
  }
  $effect.pre(() => {
    if (returned.at) onpick(returned.at);
  });

  const numberOf = (kase: Case) =>
    casesHere().filter((k) => k.scene === kase.scene && k.difficulty === kase.difficulty).indexOf(kase) + 1;
  /** The crossing: the ferry at sea, laid over the page, until it's at the other pier. */
  let main = $state<HTMLElement>();
  let boat = $state<HTMLElement>();
  let water = $state<HTMLElement>();
  let crossing = $state<{ x: number; y: number; w: number; h: number; across: boolean; back: boolean } | null>(null);
  let skip: (() => void) | null = null;
  const calm = new MediaQuery('prefers-reduced-motion: reduce');

  const pier = () => main?.querySelector<HTMLElement>('[data-ferry]') ?? null;
  /** The town's pier is at the far end of its sheet, the island's at the near one. */
  const land = () => scrollTo(0, seasons.place === 'island' ? 0 : document.documentElement.scrollHeight);

  /**
   * To the other side. The town's sheet ends in the sea and the island's begins with it, so the map slides
   * away under the ferry, there's open water for a moment, and the other map comes in behind it. A tap skips it.
   */
  async function sail() {
    if (crossing) return;
    if (seasons.asks) return void toast(t(lang, 'sailSoonWhat'), { tone: 'neutral', duration: 4200 });
    const to = seasons.place === 'town' ? 'island' : 'town';
    if (to === 'island' && !(await openIsland())) return void toast(t(lang, 'codeOffline'), { tone: 'bad', duration: 3600 });
    const from = pier()?.getBoundingClientRect();
    const focused = document.activeElement === pier() && !!pier()?.matches(':focus-visible');
    if (calm.current || !main || !from) {
      goTo(to);
      await tick();
      land();
      return pier()?.focus({ preventScroll: true });
    }
    const across = from.width > from.height;
    crossing = { x: from.x, y: from.y, w: from.width, h: from.height, across, back: to === 'town' };
    const unlock = lockScroll();
    await tick();
    const way = to === 'island' ? 1 : -1;
    const far = (across ? innerWidth : innerHeight) + 90;
    const move = (x: number) => (across ? `translateX(${x}px)` : `translateY(${x}px)`);
    const middle = { x: innerWidth / 2 - from.width / 2 - from.x, y: innerHeight / 2 - from.height / 2 - from.y };
    const LEG = 2000;
    const OPEN = 500;
    let hurry = false;
    let running: Animation[] = [];
    skip = () => {
      hurry = true;
      for (const animation of running) animation.finish();
    };
    const run = async (...list: (Animation | undefined)[]) => {
      running = list.filter((a) => !!a);
      if (hurry) for (const animation of running) animation.finish();
      await Promise.all(running.map((a) => a.finished.catch(() => {})));
    };
    const fast = { fill: 'both' as const };
    // Along the way and across it are two movements: it's clear of the pier and the freighter before it turns to the middle.
    type Point = { x: number; y: number };
    const steer = (a: Point, b: Point, easing: string, aside: string) => {
      const along = (p: Point) => (across ? `translateX(${p.x}px)` : `translateY(${p.y}px)`);
      const beside = (p: Point) => (across ? `translateY(${p.y}px)` : `translateX(${p.x}px)`);
      return [
        boat?.animate([{ transform: along(a) }, { transform: along(b) }], { ...fast, duration: LEG, easing }),
        boat?.animate([{ transform: beside(a) }, { transform: beside(b) }], { ...fast, duration: LEG, easing: aside, composite: 'add' }),
      ];
    };
    const start = { x: 0, y: 0 };
    // The two legs meet at the same speed, or the sea would jerk in the middle.
    const away = main.animate([{ transform: 'none' }, { transform: move(-way * far) }], { ...fast, duration: LEG, easing: 'cubic-bezier(0.5, 0, 0.8, 0.6)' });
    await run(away, ...steer(start, middle, 'cubic-bezier(0.45, 0, 0.4, 1)', 'cubic-bezier(0.85, 0, 0.5, 1)'));
    const speed = (2 * far) / LEG;
    water?.style.setProperty('--sea-from', way > 0 ? '#d5e0e3' : '#c4e3e6');
    water?.style.setProperty('--sea-to', way > 0 ? '#c4e3e6' : '#d5e0e3');
    water?.classList.add('open');
    goTo(to);
    await tick();
    away.cancel();
    land();
    const there = pier()?.getBoundingClientRect() ?? from;
    main.style.transform = move(way * far);
    await run(water?.querySelector('i')?.animate([{ transform: 'none' }, { transform: move(-way * speed * OPEN) }], { ...fast, duration: OPEN }));
    water?.classList.remove('open');
    main.style.transform = '';
    const come = main.animate([{ transform: move(way * far) }, { transform: 'none' }], { ...fast, duration: LEG, easing: 'cubic-bezier(0.2, 0.4, 0.5, 1)' });
    const dock = { x: there.x - from.x, y: there.y - from.y };
    await run(come, ...steer(middle, dock, 'cubic-bezier(0.6, 0, 0.45, 1)', 'cubic-bezier(0.5, 0, 0.15, 1)'));
    come.cancel();
    crossing = null;
    skip = null;
    unlock();
    await tick();
    if (focused) pier()?.focus({ preventScroll: true });
  }

  /** The first time over there, once the ferry has landed: what's different on the island. */
  let welcome = $state(false);
  $effect(() => {
    if (seasons.place === 'island' && !crossing && firstVisit('taeterle:welcome')) welcome = true;
  });

  const victimOf = (kase: Case) => sceneOf(kase).cast[kase.victim];
</script>

<div class={['home', { sailing: crossing }]}>
  <div class="top" aria-hidden="true"></div>
  <header>
    <div class="block">
      <b class="lettered">Täterle</b>
      <span aria-live="polite">{seasons.place === 'island' && !solvedCount() ? t(lang, 'islandLine') : solvedCount() ? t(lang, 'solvedOf', { n: solvedCount(), total }) : t(lang, 'tagline')}</span>
    </div>
    <button class="plain help" onclick={onHelp} title={t(lang, 'howTo')} aria-label={t(lang, 'howTo')}><Icon name="help" /></button>
    <button class="plain help" onclick={onSettings} title={t(lang, 'settings')} aria-label={t(lang, 'settings')}><Icon name="settings" /></button>
  </header>

  <main bind:this={main}>
    {#if seasons.place === 'island'}
      <Island {lang} next={now} given={!!now && victimIsGiven(now)} {counts} {openIn} still={still || sheet || welcome} away={!!crossing} {onpick} onsail={sail} />
    {:else}
      <Town
        {lang}
        next={now}
        given={!!now && victimIsGiven(now)}
        {counts}
        {openIn}
        still={still || sheet}
        ferry={seasons.open ? 'ready' : seasons.asks ? 'soon' : 'none'}
        away={!!crossing}
        {onpick}
        onsail={sail}
      />
    {/if}
  </main>

  {#if crossing}
    <!-- The whole screen is the way past it. -->
    <button class="plain voyage" onclick={() => skip?.()} aria-label={t(lang, 'skip')}>
      <span class="water" bind:this={water}><i class={{ across: crossing.across }}></i></span>
      <span class={['at-sea', { across: crossing.across, back: crossing.back }]} bind:this={boat} style:left={`${crossing.x}px`} style:top={`${crossing.y}px`} style:width={`${crossing.w}px`} style:height={`${crossing.h}px`}>
        <Ferry across={crossing.across} />
      </span>
    </button>
  {/if}

  {#if now}
    <button class={['plain', 'dock', { open: left.length }]} onclick={() => enter(now.id)}>
      <span class="mug"><Face face={victimOf(now).face} size={42} victim /></span>
      <span class="words">
        <small>{left.length ? t(lang, 'leftOpen', { n: left[0].placed, total: left[0].total }) : t(lang, solvedCount() ? 'extraNext' : 'firstCase')}</small>
        <b class="lettered">{sceneName(sceneById(now.scene), lang)}</b>
        <small>{difficultyName(lang, now.difficulty)} {numberOf(now)} · {t(lang, 'whoWith', { name: victimOf(now).name.split(' ')[0] })}</small>
      </span>
      <span class="arrow" aria-hidden="true">→</span>
    </button>
  {/if}
</div>

<SceneSheet bind:open={sheet} id={picked} {lang} />
{#if welcome}<Welcome {lang} {total} onClose={() => (welcome = false)} />{/if}

<style>
  .home {
    position: relative;
    min-height: 100dvh;
    overflow: clip;
  }

  /* Installed on an iPhone, iOS blurs whatever reaches the top edge, the title and the icons with it,
     unless a bar of one solid colour spans that edge (learnings/ios-and-webkit.md). This is the bar. */
  .top {
    position: fixed;
    z-index: 2;
    inset: 0 0 auto;
    height: calc(var(--edge) + env(safe-area-inset-top));
    background-color: var(--paper);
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
    color: var(--ink);
    background: var(--paper);
    /* The title block's own frame, or they get lost on the map. */
    border: 1.6px solid var(--ink);
    border-radius: 4px;
  }

  .block + .help {
    margin-left: auto;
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
    align-items: center;
    gap: 12px;
    width: min(100% - 20px, 440px);
    min-height: 66px;
    padding: 8px 14px 8px 12px;
    border: 1.6px solid var(--ink);
    border-radius: 6px;
    background: var(--red);
    color: #fff;
    text-align: left;
    box-shadow: 0 8px 22px -8px rgb(25 29 34 / 0.45);
  }

  /* Left open: the blue of its flag on the map. */
  /* At sea there's nothing to press but the sea. */
  .sailing .dock {
    opacity: 0;
    pointer-events: none;
  }

  .voyage {
    position: fixed;
    z-index: 2;
    inset: 0;
    display: block;
    width: 100%;
    overflow: hidden;
    cursor: default;
  }

  .water {
    position: absolute;
    inset: 0;
    overflow: hidden;
    visibility: hidden;
  }

  .water:global(.open) {
    visibility: visible;
    animation: change-sea 500ms linear both;
  }

  @keyframes change-sea {
    from {
      background-color: var(--sea-from);
    }
    to {
      background-color: var(--sea-to);
    }
  }

  .water i {
    position: absolute;
    inset: -900px;
    background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='190' height='130' fill='none' stroke='%234f8597' stroke-opacity='.5' stroke-width='1.2' stroke-linecap='round'%3E%3Cpath d='M20 30q7 -6 14 0t14 0M118 92q7 -6 14 0t14 0'/%3E%3C/svg%3E");
  }

  .at-sea {
    position: absolute;
    display: block;
    will-change: transform;
  }

  /* The wash behind it, two lines spreading. */
  .at-sea::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 88%;
    height: 90%;
    background: linear-gradient(to top, rgb(255 255 255 / 0.85), transparent);
    clip-path: polygon(22% 100%, 0 0, 16% 0, 40% 100%, 60% 100%, 84% 0, 100% 0, 78% 100%);
    animation: wash-up 700ms ease-out both;
  }

  .at-sea.across::before {
    inset: 0 88% 0 auto;
    width: 90%;
    height: auto;
    background: linear-gradient(to left, rgb(255 255 255 / 0.85), transparent);
    clip-path: polygon(100% 22%, 0 0, 0 16%, 100% 40%, 100% 60%, 0 84%, 0 100%, 100% 78%);
  }

  /* Homeward it runs the other way, so the wash is at the other end. */
  .at-sea.back::before {
    bottom: auto;
    top: 88%;
    rotate: 180deg;
  }

  .at-sea.across.back::before {
    inset: 0 auto 0 88%;
  }

  @keyframes wash-up {
    from {
      opacity: 0;
    }
  }

  .dock.open {
    background: var(--blue);
  }

  .dock:focus-visible {
    outline: 2.5px solid var(--ink);
    outline-offset: 2px;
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
    overflow: hidden;
    text-overflow: ellipsis;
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

  .mug :global(ewo-emblem) {
    box-shadow: 0 0 0 2px #fff;
  }

  @media (max-width: 380px) {
    .dock {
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
      padding-inline: max(20px, (100% - 1760px) / 2);
    }

    main {
      max-width: max(880px, min(1760px, 100vw - 40px, calc((100svh - 154px) * 2.1429)));
      padding-bottom: 80px;
    }
  }
</style>
