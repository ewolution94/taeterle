<!--
  The case is solved: the evening paper brings out an extra. It spins in the way papers do in old
  crime films, the stamp comes down on the photograph, scraps of paper fly, and everybody who had
  nothing to do with it is glad. Then what's next. Everything that moves is a transform or an opacity.
-->
<script lang="ts">
  import Face from './Face.svelte';
  import Icon from './Icon.svelte';
  import { game, isSolved, solvedCount, solvedIds, theCase, theScene, todaysCase, type Case } from '../lib/game.svelte';
  import { goHome, swap } from '../lib/leave.svelte';
  import { nextAfter } from '../../shared/shelf.mjs';
  import { lockScroll } from '../../vendor/ewo/elements/scroll-lock.js';
  import { sceneById, sceneName } from '../../shared/scenes.mjs';
  import { difficultyName, t, type Lang } from '../lib/i18n';

  let { lang, onClose }: { lang: Lang; onClose: () => void } = $props();

  const kase = $derived(theCase());
  const scene = $derived(theScene());
  const today = $derived(todaysCase());
  const daily = $derived(!!kase && kase.id === today?.id);
  const here = $derived((game.shelf?.cases ?? []).filter((k) => k.scene === kase?.scene));
  const hereDone = $derived(here.filter((k) => isSolved(k.id)).length);
  const next = $derived(kase && game.shelf ? (nextAfter(game.shelf, kase, solvedIds(), today) as Case | null) : null);

  const first = (name: string) => name.split(' ')[0];
  const story = $derived.by(() => {
    if (!scene || !kase) return '';
    const room = scene.rooms[scene.room[kase.solution[kase.victim]]];
    return t(lang, 'extraStory', {
      victim: scene.cast[kase.victim].name,
      where: lang === 'de' ? room.inDe : room.inEn,
      killer: first(scene.cast[kase.killer].name),
    });
  });
  const date = $derived(new Date().toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }));

  /** Scraps of the paper's own colours, thrown up and out from behind the photograph. */
  const COLOURS = ['#ad3320', '#2f5d7c', '#ffd748', '#7fa05a', '#fbf9f4', '#e0895f'];
  const scraps = Array.from({ length: 46 }, (_, i) => {
    const side = (i / 45) * 2 - 1;
    return {
      x: Math.round(side * 46 + (Math.random() - 0.5) * 12),
      up: Math.round(14 + Math.random() * 34),
      turn: Math.round((Math.random() - 0.5) * 1400),
      wait: Math.round(Math.random() * 220),
      time: Math.round(1900 + Math.random() * 1200),
      wide: Math.round(6 + Math.random() * 7),
      colour: COLOURS[i % COLOURS.length],
    };
  });

  let dialog = $state<HTMLDialogElement>();
  let go = $state<HTMLButtonElement>();

  $effect(() => {
    if (!dialog) return;
    dialog.showModal();
    go?.focus({ preventScroll: true });
    const unlock = lockScroll();
    return () => {
      unlock();
      if (dialog?.open) dialog.close();
    };
  });

  function onward() {
    if (next) swap(next.id);
    else goHome();
  }
</script>

<dialog
  bind:this={dialog}
  aria-labelledby="extra-title"
  aria-describedby="extra-story"
  oncancel={(e) => {
    e.preventDefault();
    onClose();
  }}
>
  {#if kase && scene}
    {@const killer = scene.cast[kase.killer]}
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -- a tap beside the paper; Esc and the ✕ do the same -->
    <div class="room" onclick={(e) => e.target === e.currentTarget && onClose()}>
      <button class="plain close" onclick={onClose} aria-label={t(lang, 'seePlan')} title={t(lang, 'seePlan')}><Icon name="close" size={18} /></button>
      <article>
        <header>
          <b class="lettered">{t(lang, 'extra')}</b>
          <span>{date}</span>
        </header>
        <h2 id="extra-title" class="lettered">{t(lang, 'extraHead', { name: killer.name })}</h2>
        <div class="front">
          <figure>
            <div class="photo"><Face face={killer.face} /></div>
            <span class="stamp lettered">{t(lang, 'right')}</span>
          </figure>
          <div class="column">
            <p class="kicker lettered">
              {hereDone === here.length ? t(lang, 'extraAll', { n: here.length }) : daily ? t(lang, 'todaySolved') : `${sceneName(scene, lang)} · ${difficultyName(lang, kase.difficulty)}`}
            </p>
            <p id="extra-story">{story}</p>
          </div>
        </div>
        <div class="glad">
          <span>{t(lang, 'extraGlad')}</span>
          <div class="faces">
            {#each scene.cast as person, who (person.name)}
              {#if who !== kase.victim && who !== kase.killer}<i style:--i={who}><Face face={person.face} happy /></i>{/if}
            {/each}
          </div>
        </div>
        <footer>
          <div class="ticks" aria-hidden="true">
            {#each here as k, i (k.id)}<i class={{ on: i < hereDone, new: i === hereDone - 1 }}></i>{/each}
          </div>
          <span>{t(lang, 'extraHere', { n: hereDone, total: here.length })}</span>
          <span>{t(lang, 'solvedOf', { n: solvedCount(), total: game.shelf?.cases.length ?? 0 })}</span>
        </footer>
      </article>
      <div class="acts">
        <button class={['ruled', next && next.id === today?.id ? 'case' : 'primary', 'on']} bind:this={go} onclick={onward}>
          <span>{next ? t(lang, next.id === today?.id ? 'extraToday' : 'extraNext') : t(lang, 'done')}</span>
          {#if next}<small>{sceneName(sceneById(next.scene), lang)} · {difficultyName(lang, next.difficulty)}</small>{/if}
        </button>
        <button class="ruled quiet" onclick={onClose}>{t(lang, 'seePlan')}</button>
        {#if next}<button class="ruled quiet" onclick={goHome}>{t(lang, 'extraMap')}</button>{/if}
      </div>
    </div>
    <div class="scraps" aria-hidden="true">
      {#each scraps as s, i (i)}
        <i
          style:--x={`${s.x}vmin`}
          style:--up={`${-s.up}vh`}
          style:--turn={`${s.turn}deg`}
          style:--wait={`${s.wait}ms`}
          style:--time={`${s.time}ms`}
          style:width={`${s.wide}px`}
          style:background={s.colour}
        ></i>
      {/each}
    </div>
  {/if}
</dialog>

<style>
  dialog {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    overflow: hidden;
    background: none;
    color: var(--ink);
  }

  dialog::backdrop {
    background: rgb(25 29 34 / 0.72);
    top: var(--edge);
    animation: dim 260ms ease-out backwards;
  }

  @keyframes dim {
    from {
      opacity: 0;
    }
  }

  .room {
    height: 100%;
    overflow: auto;
    display: grid;
    align-content: safe center;
    justify-items: center;
    gap: 14px;
    padding: calc(14px + env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) calc(14px + env(safe-area-inset-bottom))
      max(14px, env(safe-area-inset-left));
  }

  /* On the dark around the paper, in the corner where every sheet has its own. */
  .close {
    position: fixed;
    z-index: 2;
    top: calc(12px + env(safe-area-inset-top));
    right: max(12px, env(safe-area-inset-right));
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--sheet);
    color: var(--ink);
  }

  @media (hover: hover) {
    .close:hover {
      background: var(--lit);
    }
  }

  article {
    width: 100%;
    max-width: 540px;
    padding: 12px 16px 14px;
    background: var(--sheet);
    border: 1.3px solid var(--ink);
    border-radius: 2px;
    box-shadow: 0 18px 50px -12px rgb(0 0 0 / 0.6);
    animation: spin-in 820ms cubic-bezier(0.16, 0.75, 0.3, 1) backwards;
  }

  /* Out of the distance, twice round, and flat on the table. */
  @keyframes spin-in {
    from {
      transform: rotate(-740deg) scale(0.04);
    }
  }

  header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding-bottom: 6px;
    border-bottom: 3px double var(--ink);
  }

  header b {
    font-size: 17px;
    letter-spacing: 0.16em;
  }

  header span {
    font-size: 12px;
    color: var(--ink-2);
  }

  h2 {
    margin: 12px 0;
    font-size: clamp(29px, 9vw, 46px);
    font-variation-settings: 'wdth' 70;
    font-weight: 780;
    letter-spacing: 0;
    line-height: 0.98;
    text-wrap: balance;
  }

  .front {
    display: grid;
    grid-template-columns: minmax(0, 0.95fr) minmax(0, 1fr);
    gap: 16px;
    align-items: center;
  }

  figure {
    position: relative;
    margin: 0;
  }

  /* The photograph from the station, against the wall with the height lines. */
  .photo {
    display: grid;
    place-items: center;
    padding: 15px 0 13px;
    border: 1.3px solid var(--ink);
    background: repeating-linear-gradient(0deg, var(--line) 0 1px, transparent 1px 19px), #e9e4d7;
  }

  .photo :global(ewo-emblem) {
    width: 68%;
    height: auto;
    aspect-ratio: 1;
  }

  .stamp {
    position: absolute;
    right: -10px;
    bottom: 9px;
    padding: 5px 10px 4px;
    font-size: clamp(12px, 3.7vw, 17px);
    font-variation-settings: 'wdth' 80;
    letter-spacing: 0.08em;
    line-height: 1.1;
    color: var(--red);
    background: rgb(251 249 244 / 0.92);
    border: 2.4px solid currentColor;
    border-radius: 4px;
    rotate: -9deg;
    animation: thump 300ms 900ms cubic-bezier(0.3, 0, 0.4, 1.2) backwards;
  }

  @keyframes thump {
    from {
      opacity: 0;
      transform: scale(2.6);
    }
  }

  .column p {
    margin: 0;
    font-size: 14.5px;
    line-height: 1.45;
  }

  .column .kicker {
    margin-bottom: 6px;
    font-size: 11px;
    letter-spacing: 0.07em;
    line-height: 1.35;
    color: var(--blue);
  }

  .glad {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 14px;
    padding: 9px 0;
    border-block: 1px solid var(--line);
    font-size: 13px;
    color: var(--ink-2);
  }

  .faces {
    display: flex;
    gap: 7px;
  }

  .faces i {
    display: block;
    width: clamp(30px, 9vw, 42px);
    line-height: 0;
    animation: hop 460ms calc(1150ms + var(--i) * 70ms) cubic-bezier(0.3, 0, 0.6, 1) 3;
  }

  .faces :global(ewo-emblem) {
    width: 100%;
    height: auto;
    aspect-ratio: 1;
  }

  @keyframes hop {
    40% {
      transform: translateY(-9px);
    }

    80% {
      transform: none;
    }
  }

  footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 5px 12px;
    margin-top: 11px;
    font-size: 12px;
    color: var(--ink-2);
  }

  .ticks {
    flex: 1 0 100%;
    display: flex;
    gap: 3px;
  }

  .ticks i {
    flex: 1;
    height: 8px;
    border-radius: 1px;
    background: #ded9cc;
  }

  .ticks .on {
    background: var(--blue);
  }

  .ticks .new {
    background: var(--red);
    animation: thump 320ms 1250ms ease-out backwards;
  }

  .acts {
    width: 100%;
    max-width: 540px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    animation: rise 320ms 700ms ease-out backwards;
  }

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(14px);
    }
  }

  .acts button {
    flex: 1 1 40%;
  }

  .acts .on {
    flex-basis: 100%;
    min-height: 54px;
    align-content: center;
    font-size: 13.5px;
    border-color: var(--sheet);
  }

  .acts small {
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.03em;
    text-transform: none;
    opacity: 0.85;
  }

  .acts .quiet {
    background: var(--sheet);
    color: var(--ink);
  }

  .scraps {
    position: absolute;
    left: 50%;
    top: 42%;
    pointer-events: none;
  }

  .scraps i {
    position: absolute;
    height: 13px;
    border-radius: 1px;
    opacity: 0;
    animation: fly var(--time) calc(780ms + var(--wait)) linear;
  }

  @keyframes fly {
    0% {
      opacity: 1;
      transform: none;
      animation-timing-function: cubic-bezier(0.1, 0.7, 0.4, 1);
    }

    32% {
      opacity: 1;
      transform: translate(calc(var(--x) * 0.8), var(--up)) rotate(calc(var(--turn) * 0.4));
      animation-timing-function: cubic-bezier(0.5, 0, 0.8, 0.7);
    }

    85% {
      opacity: 1;
    }

    100% {
      opacity: 0;
      transform: translate(calc(var(--x) * 1.15), 62vh) rotate(var(--turn));
    }
  }

  /* A phone on its side: the headline and the story beside the photograph, the buttons in one row. */
  @media (min-width: 560px) and (max-height: 560px) {
    .room {
      gap: 8px;
      padding-block: 8px;
    }

    article {
      max-width: 660px;
      padding: 7px 14px 9px;
      display: grid;
      grid-template-columns: 150px minmax(0, 1fr);
      column-gap: 20px;
    }

    header,
    footer {
      grid-column: 1 / -1;
    }

    h2 {
      grid-column: 2;
      margin: 8px 0 4px;
      font-size: 27px;
    }

    .front {
      display: contents;
    }

    figure {
      grid-column: 1;
      grid-row: 2 / span 3;
      align-self: center;
      margin-top: 8px;
    }

    .column {
      grid-column: 2;
    }

    .column p {
      font-size: 13.5px;
    }

    .column .kicker {
      margin-bottom: 2px;
    }

    .glad {
      grid-column: 2;
      margin-top: 6px;
      padding: 6px 0;
    }

    .faces i {
      width: 30px;
    }

    footer {
      margin-top: 7px;
    }

    .acts {
      max-width: 660px;
    }

    .acts button,
    .acts .on {
      flex: 1 1 0;
      min-height: 44px;
    }
  }

  /* A large screen reads it from further away. */
  @media (min-width: 900px) and (min-height: 900px) {
    article,
    .acts {
      zoom: 1.25;
    }
  }

  @media (min-width: 1400px) and (min-height: 1200px) {
    article,
    .acts {
      zoom: 1.55;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    article,
    .stamp,
    .faces i,
    .ticks .new,
    .acts {
      animation: none;
    }

    .scraps {
      display: none;
    }
  }
</style>
