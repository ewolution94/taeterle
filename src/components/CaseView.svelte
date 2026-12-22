<!-- One case, start to finish: the plan, who was there, their statements, and the accusation. -->
<script lang="ts">
  import Plan from './Plan.svelte';
  import Cast from './Cast.svelte';
  import Clues from './Clues.svelte';
  import Accuse from './Accuse.svelte';
  import {
    checkPlan,
    clearPlan,
    closeCase,
    everybodyPlaced,
    game,
    isSolved,
    placedCount,
    setAssist,
    theCase,
    theScene,
  } from '../lib/game.svelte';
  import { clueText } from '../../shared/clues.mjs';
  import { difficultyName, t, type Lang } from '../lib/i18n';

  let { lang }: { lang: Lang } = $props();

  let accusing = $state(false);
  let clearing = $state(false);

  const kase = $derived(theCase());
  const scene = $derived(theScene());
  const done = $derived(!!kase && isSolved(kase.id));
  const total = $derived(scene?.cast.length ?? 0);
  const activeText = $derived.by(() => {
    if (!kase || !scene || game.activeClue === null) return null;
    return clueText(kase.clues[game.activeClue], { scene, cast: scene.cast, lang });
  });

  /** The line under the title: what to do next, or how far along you are. */
  const status = $derived.by(() => {
    if (done) return t(lang, 'closed');
    if (game.said === 'notEverybody') return t(lang, 'notEverybody');
    if (game.said === 'wrongPlan') return t(lang, 'wrongPlan');
    if (game.said === 'planRight') return t(lang, 'planRight');
    if (game.notes) return t(lang, 'notesHint');
    if (game.picked !== null) return t(lang, 'tapSquare');
    if (everybodyPlaced()) return t(lang, 'allPlaced');
    if (placedCount() <= 1) return t(lang, 'pickSomeone');
    return t(lang, 'placed', { n: placedCount(), total });
  });
</script>

{#if kase && scene}
  <div class="sheet">
    <header class="head">
      <button class="plain nav lettered" onclick={closeCase} aria-label={t(lang, 'back')}>
        <span aria-hidden="true">←</span>
      </button>
      <div class="ttl">
        <b class="lettered">{scene.name}</b>
        <span class="mono">{lang === 'de' ? scene.whenDe : scene.whenEn}</span>
      </div>
      <span class="caseno lettered">{difficultyName(lang, kase.difficulty)}</span>
    </header>

    <!--
      The plan stays put while the statements scroll past it. Tapping a statement lights the
      squares it allows, and on a phone the list starts below the fold — so without this you
      would be lighting a plan you can't see.
    -->
    <div class="pinned">
      <p class={['status', { warn: game.said === 'wrongPlan' || game.said === 'notEverybody' }]}>{status}</p>

      {#if activeText}
        <p class="band">
          <span class="n mono">{String((game.activeClue ?? 0) + 1).padStart(2, '0')}</span>
          <span>{activeText}</span>
        </p>
      {/if}

      <Plan {lang} />
      <!-- The cast stays with the plan: you read a statement further down, then pick its person. -->
      <Cast {lang} />
    </div>

    <div class="acts">
      <button
        class={['ruled', { primary: game.notes }]}
        onclick={() => (game.notes = !game.notes)}
        aria-pressed={game.notes}
      >
        {game.notes ? t(lang, 'notesOn') : t(lang, 'notes')}
      </button>
      {#if done}
        <button class="ruled quiet" onclick={closeCase}>{t(lang, 'back')}</button>
      {:else if everybodyPlaced()}
        <button class="ruled case" onclick={() => (accusing = true)}>{t(lang, 'accuse')}</button>
      {:else}
        <button class="ruled" onclick={checkPlan}>{t(lang, 'checkPlan')}</button>
      {/if}
    </div>

    <div class="assist">
      <div class="switchrow">
        <ewo-switch
          checked={game.assist}
          aria-label={t(lang, 'assist')}
          onchange={(event) => setAssist(event.detail.checked)}
        ></ewo-switch>
        <span>
          <b>{t(lang, 'assist')}</b>
          <small>{t(lang, 'assistWhat')}</small>
        </span>
      </div>
    </div>

    <h2 class="sub lettered">{t(lang, 'statements')}</h2>
    <Clues {lang} />

    {#if !done}
      <div class="foot">
        {#if clearing}
          <p class="ask">{t(lang, 'clearAsk')}</p>
          <div class="acts">
            <button
              class="ruled case"
              onclick={() => {
                clearPlan();
                clearing = false;
              }}>{t(lang, 'clear')}</button
            >
            <button class="ruled quiet" onclick={() => (clearing = false)}>{t(lang, 'back')}</button>
          </div>
        {:else}
          <button class="plain clear lettered" onclick={() => (clearing = true)}>{t(lang, 'clear')}</button>
        {/if}
      </div>
    {/if}
  </div>

  {#if accusing}
    <Accuse {lang} onClose={() => (accusing = false)} />
  {/if}
{/if}

<style>
  .head {
    display: flex;
    align-items: center;
    gap: 8px;
    border-bottom: 1.5px solid var(--ink);
    padding: 10px 2px 7px;
    margin-bottom: 7px;
  }

  .nav {
    flex: 0 0 auto;
    width: 28px;
    height: 28px;
    display: grid;
    place-items: center;
    border: 1.2px solid var(--line);
    border-radius: 3px;
    color: var(--ink-2);
    font-size: 14px;
  }

  .ttl {
    flex: 1;
    min-width: 0;
  }

  .ttl b {
    display: block;
    font-size: 15.5px;
    font-variation-settings: 'wdth' 88;
    letter-spacing: 0.01em;
    line-height: 1.2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ttl span {
    font-size: 10.5px;
    letter-spacing: 0.02em;
    color: var(--ink-2);
  }

  .caseno {
    flex: 0 0 auto;
    font-size: 9.5px;
    letter-spacing: 0.14em;
    color: var(--ink-3);
    border: 1.2px solid var(--line);
    border-radius: 3px;
    padding: 3px 6px;
  }

  /* Only where it leaves room to scroll: the block is the plan plus two lines, a little over half
     of a 844 px phone. On a short screen it would leave the statements a slot too narrow to read
     in, so there it simply scrolls with the rest. */
  @media (min-height: 700px) {
    .pinned {
      position: sticky;
      top: 0;
      z-index: 5;
      background: var(--paper);
      padding-bottom: 6px;
      /* The paper's tooth shows through a transparent background, so the pinned block paints its
         own and the sheet's texture ends at a hairline rather than mid-square. */
      box-shadow: 0 1px 0 color-mix(in oklab, var(--line) 70%, transparent);
    }
  }

  .status {
    margin: 0 2px 8px;
    font-size: 12.5px;
    color: var(--ink-2);
    min-height: 1.3em;
  }

  .status.warn {
    color: var(--red);
  }

  .band {
    display: flex;
    gap: 9px;
    border-left: 2.5px solid var(--red);
    padding: 3px 2px 3px 9px;
    margin: 0 2px 10px;
    font-size: 13.5px;
    line-height: 1.35;
  }

  .band .n {
    flex: 0 0 auto;
    font-size: 10px;
    color: var(--red);
    padding-top: 2px;
  }

  .acts {
    display: flex;
    gap: 8px;
    margin-top: 12px;
  }

  .acts :global(button) {
    flex: 1;
  }

  .assist {
    margin-top: 12px;
    border-top: 0.5px solid var(--line);
    border-bottom: 0.5px solid var(--line);
    padding: 9px 2px;
  }

  .assist .switchrow {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .assist span {
    display: grid;
  }

  .assist b {
    font-size: 13px;
    font-weight: 600;
  }

  .assist small {
    font-size: 11.5px;
    color: var(--ink-3);
    line-height: 1.3;
  }

  .sub {
    margin: 16px 2px 0;
    font-size: 10.5px;
    letter-spacing: 0.16em;
    color: var(--ink-3);
  }

  .foot {
    margin-top: 16px;
  }

  .ask {
    margin: 0;
    font-size: 12.5px;
    color: var(--ink-2);
  }

  .clear {
    font-size: 10px;
    letter-spacing: 0.14em;
    color: var(--ink-3);
    padding: 4px 2px;
  }
</style>
