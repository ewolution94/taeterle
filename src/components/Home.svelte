<!--
  The front of the file: today's case, then the scenes, each a drawer of cases by difficulty.
  The title block is drawn the way a drawing's is — a ruled box in the corner of the sheet.
-->
<script lang="ts">
  import { game, inProgress, isSolved, openCases, solvedCount, todaysCase } from '../lib/game.svelte';
  import { enter } from '../lib/leave.svelte';
  import { ORDER } from '../../shared/shelf.mjs';
  import { scenes } from '../../shared/scenes.mjs';
  import { difficultyName, t, type Lang } from '../lib/i18n';

  let { lang, onSettings }: { lang: Lang; onSettings: () => void } = $props();

  const today = $derived(todaysCase());
  const todayScene = $derived(today ? scenes.find((s: { id: string }) => s.id === today.scene) : null);
  const left = $derived(openCases().slice(0, 4));
  const total = $derived(game.shelf?.cases.length ?? 0);

  /** The cases of one scene, by difficulty, in the order they are shelved. */
  const casesOf = (sceneId: string) =>
    (game.shelf?.cases ?? [])
      .filter((k) => k.scene === sceneId)
      .sort((a, b) => ORDER.indexOf(a.difficulty) - ORDER.indexOf(b.difficulty));

  let open = $state<string | null>(null);
</script>

<div class="sheet">
  <header class="title">
    <div class="block">
      <b class="lettered">Täterle</b>
      <span>{t(lang, 'tagline')}</span>
    </div>
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -- the element's own <button> inside makes Enter and Space click -->
    <ewo-settings-button onclick={onSettings} aria-label={t(lang, 'settings')}></ewo-settings-button>
  </header>

  {#if today && todayScene}
    <section class="daily">
      <h2 class="lettered">{t(lang, 'caseOfTheDay')}</h2>
      <button class="plain card" onclick={() => enter(today.id)}>
        <span class="name lettered">{todayScene.name}</span>
        <span class="when mono">{lang === 'de' ? todayScene.whenDe : todayScene.whenEn}</span>
        <span class="row">
          <span class="tag lettered">{difficultyName(lang, today.difficulty)}</span>
          <span class="go lettered">
            {isSolved(today.id) ? t(lang, 'again') : inProgress(today.id) ? t(lang, 'resume') : t(lang, 'openCase')}
            <span aria-hidden="true">→</span>
          </span>
        </span>
      </button>
    </section>
  {/if}

  {#if left.length}
    <section class="left">
      <h2 class="lettered">{t(lang, 'openCases')}</h2>
      {#each left as { kase, placed, total: people } (kase.id)}
        <button class="plain drawer" onclick={() => enter(kase.id)}>
          <span class="dname lettered">{scenes.find((s: { id: string }) => s.id === kase.scene)?.name}</span>
          <span class="dcount">{difficultyName(lang, kase.difficulty)}</span>
          <span class="dcount mono">{placed}/{people}</span>
          <span class="chev" aria-hidden="true">→</span>
        </button>
      {/each}
    </section>
  {/if}

  <section class="archive">
    <h2 class="lettered">
      {t(lang, 'archive')}
      <small class="mono">{solvedCount()}&thinsp;/&thinsp;{total} {t(lang, 'solved')}</small>
    </h2>

    <ul class="drawers">
      {#each scenes as scene (scene.id)}
        {@const list = casesOf(scene.id)}
        {@const doneHere = list.filter((k) => isSolved(k.id)).length}
        <li>
          <button
            class="plain drawer"
            aria-expanded={open === scene.id}
            onclick={() => (open = open === scene.id ? null : scene.id)}
          >
            <span class="dname lettered">{scene.name}</span>
            <span class="dcount mono">{doneHere}/{list.length}</span>
            <span class="chev" aria-hidden="true">{open === scene.id ? '−' : '+'}</span>
          </button>
          {#if open === scene.id}
            <div class="cases">
              {#each ORDER as difficulty (difficulty)}
                {@const group = list.filter((k) => k.difficulty === difficulty)}
                {#if group.length}
                  <div class="group">
                    <span class="glabel lettered">{difficultyName(lang, difficulty)}</span>
                    <div class="chips">
                      {#each group as kase, i (kase.id)}
                        <button
                          class={['plain', 'chip', 'mono', { done: isSolved(kase.id), started: inProgress(kase.id) }]}
                          onclick={() => enter(kase.id)}
                          aria-label={`${scene.name}, ${difficultyName(lang, difficulty)} ${i + 1}`}
                        >
                          {i + 1}
                        </button>
                      {/each}
                    </div>
                  </div>
                {/if}
              {/each}
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  </section>
</div>

<style>
  .title {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 16px 0 12px;
  }

  .block {
    flex: 1;
    border: 1.6px solid var(--ink);
    border-radius: 4px;
    padding: 8px 11px 9px;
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
    font-size: 11.5px;
    color: var(--ink-2);
    line-height: 1.3;
  }

  h2 {
    margin: 0 2px 7px;
    font-size: 10.5px;
    letter-spacing: 0.16em;
    color: var(--ink-3);
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
  }

  h2 small {
    font-size: 10px;
    letter-spacing: 0.02em;
    text-transform: none;
  }

  .daily {
    margin-top: 6px;
  }

  .card {
    width: 100%;
    display: grid;
    gap: 2px;
    text-align: left;
    background: var(--sheet);
    border: 1.6px solid var(--ink);
    border-radius: 4px;
    padding: 12px 13px 11px;
  }

  .name {
    font-size: 16px;
    font-variation-settings: 'wdth' 88;
    letter-spacing: 0.02em;
  }

  .when {
    font-size: 10.5px;
    color: var(--ink-2);
  }

  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: 8px;
  }

  .tag {
    font-size: 9.5px;
    letter-spacing: 0.14em;
    color: var(--ink-3);
    border: 1.2px solid var(--line);
    border-radius: 3px;
    padding: 2px 6px;
  }

  .go {
    font-size: 11px;
    letter-spacing: 0.1em;
    color: var(--red);
  }

  .left {
    margin-top: 22px;
  }

  .archive {
    margin-top: 22px;
  }

  .drawers {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .drawer {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 11px 2px;
    border-bottom: 0.5px solid var(--line);
    text-align: left;
  }

  .dname {
    flex: 1;
    font-size: 12.5px;
    font-variation-settings: 'wdth' 84;
    letter-spacing: 0.05em;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .dcount {
    font-size: 10.5px;
    color: var(--ink-3);
  }

  .chev {
    width: 15px;
    text-align: center;
    color: var(--ink-2);
    font-size: 14px;
  }

  .cases {
    padding: 8px 2px 12px;
    display: grid;
    gap: 9px;
    border-bottom: 0.5px solid var(--line);
  }

  .group {
    display: grid;
    gap: 5px;
  }

  .glabel {
    font-size: 9px;
    letter-spacing: 0.14em;
    color: var(--ink-3);
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  .chip {
    width: 32px;
    height: 32px;
    display: grid;
    place-items: center;
    border: 1.2px solid var(--line);
    border-radius: 3px;
    font-size: 11.5px;
    color: var(--ink-2);
  }

  .chip.started {
    border-color: var(--blue);
    color: var(--blue);
  }

  /* A closed case is stamped, not greyed: the drawer should look worked through. */
  .chip.done {
    background: var(--ink);
    border-color: var(--ink);
    color: var(--paper);
  }
</style>
