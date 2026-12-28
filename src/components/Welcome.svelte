<!--
  The first time on the island: a postcard from Santa Limonia with what's different here. It comes in when the
  ferry has landed, once per device (the user, 2026-12-29). Its picture side is on top, what's new is written below.
-->
<script lang="ts">
  import Face from './Face.svelte';
  import Icon from './Icon.svelte';
  import { FLOORS } from '../lib/floors';
  import { CROWD } from '../../shared/island.mjs';
  import { RULES } from '../../shared/clues.mjs';
  import { lockScroll } from '../../vendor/ewo/elements/scroll-lock.js';
  import { t, type Lang } from '../lib/i18n';

  let { lang, total, onClose }: { lang: Lang; total: number; onClose: () => void } = $props();

  const PALM =
    'M0 0q-3-4 0-9q3 5 0 9zM0 0q3-4 8.6-2.8q-3.8 4.4-8.6 2.8zM0 0q5 1 5.3 7.3q-5.6-2-5.3-7.3zM0 0q0 5-5.3 7.3q-0.9-5.9 5.3-7.3zM0 0q-4.9 1.6-8.6-2.8q5-2.4 8.6 2.8z';
  const palms = [[62, 108, 1.7], [118, 96, 1.2], [420, 104, 1.5], [474, 112, 1.9], [368, 92, 1.05]];
  const faces = [CROWD.ramona, CROWD.salvatore, CROWD.viola];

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
</script>

<dialog
  bind:this={dialog}
  aria-labelledby="welcome-title"
  oncancel={(e) => {
    e.preventDefault();
    onClose();
  }}
>
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -- a tap beside the card; Esc and the ✕ do the same -->
  <div class="room" onclick={(e) => e.target === e.currentTarget && onClose()}>
    <article>
      <button class="plain close" onclick={onClose} aria-label={t(lang, 'guideSkip')} title={t(lang, 'guideSkip')}><Icon name="close" size={18} /></button>
      <div class="picture">
        <svg viewBox="0 0 540 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <rect width="540" height="150" fill="#c4e3e6" />
          <circle cx="272" cy="96" r="62" fill="#ffd748" /><circle cx="272" cy="96" r="76" fill="none" stroke="#ffd748" stroke-width="2" stroke-dasharray="3 9" />
          <path d="M-10 118Q60 82 150 96T300 92T450 90T560 116V170H-10Z" fill="#e8edcf" stroke="#191d22" stroke-width="1.8" />
          <path d="M-10 134Q90 108 200 118T400 112T560 134V170H-10Z" fill="#f4e6bf" />
          <path d="M-10 146Q120 128 270 138T560 146V170H-10Z" fill="#9fd0d8" stroke="#fdfbf5" stroke-width="3" />
          {#each palms as [x, y, s], i (i)}
            <path d={`M${x} ${y}q${3 * s} ${9 * s} ${-1 * s} ${19 * s}`} fill="none" stroke="#93643f" stroke-width={2.6 * s} stroke-linecap="round" />
            <path d={PALM} transform={`translate(${x} ${y}) scale(${s * 1.9}) rotate(${i * 31})`} fill="#86a366" stroke="#191d22" stroke-width="0.6" stroke-linejoin="round" />
          {/each}
        </svg>
        <svg class="stamp" viewBox="0 0 46 54" aria-hidden="true">
          <rect x="2" y="2" width="42" height="50" fill="#fdfbf5" stroke="#fdfbf5" stroke-width="4" stroke-dasharray="0.1 5.6" stroke-linecap="round" />
          <rect x="6" y="6" width="34" height="42" fill="#cddbc1" stroke="#191d22" stroke-width="1" />
          <path d="M23 13q3 1 3.5 4q6 3 6 10.5q0 7-6 10q-1 3-3.5 3.5q-2.5-0.5-3.5-3.5q-6-3-6-10q0-7.500 6-10.5q0.5-3 3.5-4Z" fill="#ffd748" stroke="#191d22" stroke-width="1.3" stroke-linejoin="round" />
          <path d="M23.5 13q3-5 9-3.5q-2 5-9 3.5Z" fill="#86a366" stroke="#191d22" stroke-width="1.1" stroke-linejoin="round" />
        </svg>
        <h2 id="welcome-title" class="lettered"><small>{t(lang, 'welcomeTo')}</small> Santa Limonia</h2>
      </div>

      <ul>
        <li>
          <span class="sign faces">{#each faces as person (person.name)}<i><Face face={person.face} size={34} /></i>{/each}</span>
          <div><b>{t(lang, 'welcomePeople')}</b><p>{t(lang, 'welcomePeopleText')}</p></div>
        </li>
        <li>
          <span class="sign"><i class="chip lettered">{t(lang, 'forAll')}</i></span>
          <div><b>{t(lang, 'welcomeRules')}</b><p>{t(lang, 'welcomeRulesText', { rule: RULES.each[lang] })}</p></div>
        </li>
        <li>
          <span class="sign">
            <svg class="tiles" viewBox="0 0 200 100" aria-hidden="true">
              <rect width="100" height="100" fill={FLOORS.sea.base} /><rect x="100" width="100" height="100" fill={FLOORS.rocks.base} />
              <svg width="100" height="100"><path d={FLOORS.sea.d} class="wave" /><path d={FLOORS.sea.d} class="wave" transform="translate(0 50)" /></svg>
              <path d={FLOORS.rocks.d} class="crack" transform="translate(100 0)" />
              <path d="M100 0V100" class="edge" /><rect x="2" y="2" width="196" height="96" class="edge" />
            </svg>
          </span>
          <div><b>{t(lang, 'welcomeSea')}</b><p>{t(lang, 'welcomeSeaText')}</p></div>
        </li>
        <li>
          <span class="sign number lettered">{total}</span>
          <div><b>{t(lang, 'welcomePlaces')}</b><p>{t(lang, 'welcomePlacesText')}</p></div>
        </li>
      </ul>
      <button class="ruled primary" bind:this={go} onclick={onClose}>{t(lang, 'welcomeGo')}</button>
    </article>
  </div>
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
    background: rgb(25 29 34 / 0.5);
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
    padding: calc(14px + env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) calc(14px + env(safe-area-inset-bottom))
      max(14px, env(safe-area-inset-left));
  }

  article {
    position: relative;
    width: 100%;
    max-width: 480px;
    padding: 8px 8px 14px;
    background: var(--sheet);
    border: 1.3px solid var(--ink);
    border-radius: 4px;
    box-shadow: 0 18px 50px -12px rgb(0 0 0 / 0.55);
    animation: posted 620ms cubic-bezier(0.2, 0.9, 0.3, 1.08) backwards;
  }

  /* Dropped onto the map, and it settles. */
  @keyframes posted {
    from {
      opacity: 0;
      transform: translateY(-46vh) rotate(-13deg) scale(1.08);
    }
  }

  .picture {
    position: relative;
    height: clamp(124px, 21vh, 168px);
    border: 1.3px solid var(--ink);
    overflow: hidden;
  }

  .picture > svg:first-child {
    display: block;
    width: 100%;
    height: 100%;
  }

  .stamp {
    position: absolute;
    top: 9px;
    left: 10px;
    width: 40px;
    rotate: -5deg;
    filter: drop-shadow(0 1px 1px rgb(25 29 34 / 0.35));
  }

  h2 {
    position: absolute;
    inset: auto 0 11px;
    margin: 0;
    text-align: center;
    font-size: clamp(29px, 9.4vw, 43px);
    font-variation-settings: 'wdth' 78;
    font-weight: 800;
    letter-spacing: 0.01em;
    line-height: 0.98;
    color: var(--red);
    paint-order: stroke;
    -webkit-text-stroke: 7px var(--sheet);
  }

  h2 small {
    display: block;
    margin-bottom: 2px;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: var(--ink);
    -webkit-text-stroke-width: 5px;
  }

  .close {
    position: absolute;
    z-index: 2;
    top: 16px;
    right: 16px;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border: 1.3px solid var(--ink);
    border-radius: 50%;
    background: var(--sheet);
    color: var(--ink);
  }

  @media (hover: hover) {
    .close:hover {
      background: var(--lit);
    }
  }

  ul {
    list-style: none;
    margin: 6px 8px 14px;
    padding: 0;
  }

  li {
    display: grid;
    grid-template-columns: 74px 1fr;
    gap: 14px;
    align-items: center;
    padding: 10px 0;
  }

  li + li {
    border-top: 1px dashed var(--line);
  }

  li b {
    font-size: 15px;
    line-height: 1.25;
  }

  li p {
    margin: 2px 0 0;
    font-size: 13.5px;
    line-height: 1.4;
    color: var(--ink-2);
  }

  .sign {
    display: grid;
    place-items: center;
  }

  .faces {
    display: flex;
    justify-content: center;
  }

  .faces i + i {
    margin-left: -13px;
  }

  .chip {
    padding: 7px 8px;
    border-radius: 4px;
    background: var(--ink);
    color: var(--sheet);
    font-style: normal;
    font-size: 11.5px;
    letter-spacing: 0.05em;
    white-space: nowrap;
  }

  .tiles {
    width: 72px;
  }

  .tiles path,
  .edge {
    fill: none;
  }

  .wave {
    stroke: #e4f3f3;
    stroke-width: 5;
  }

  .crack {
    stroke: #7f7c72;
    stroke-width: 3.4;
    stroke-linejoin: round;
  }

  .edge {
    stroke: var(--ink);
    stroke-width: 4;
  }

  .number {
    font-size: 30px;
    font-variation-settings: 'wdth' 78;
    font-weight: 780;
    color: var(--blue);
  }

  article > .ruled {
    display: block;
    width: calc(100% - 16px);
    margin: 0 8px;
  }

  @media (max-height: 620px) {
    li {
      padding: 7px 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    article,
    dialog::backdrop {
      animation: none;
    }
  }
</style>
