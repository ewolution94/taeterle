<!-- What a case needs now and then: the help, checking, going back to the save point, starting over. -->
<script lang="ts">
  import PencilGuide from './PencilGuide.svelte';
  import { canRestore, checkPlan, clearPlan, game, restoreSave, setAssist } from '../lib/game.svelte';
  import { rules, t, type Lang } from '../lib/i18n';

  let { open = $bindable(false), lang }: { open?: boolean; lang: Lang } = $props();

  function run(action: () => void) {
    action();
    open = false;
  }
</script>

<ewo-sheet {open} label={t(lang, 'caseMenu')} oncancel={() => (open = false)} onclose={() => (open = false)}>
  <span slot="heading">{t(lang, 'caseMenu')}</span>
  <div class="body">
    <div class="row">
      <span>
        <b>{t(lang, 'assist')}</b>
        <small>{t(lang, 'assistWhat')}</small>
      </span>
      <ewo-switch
        checked={game.assist}
        aria-label={t(lang, 'assist')}
        onchange={(event) => setAssist(event.detail.checked)}
      ></ewo-switch>
    </div>
    {#if !game.closed}
      <div class="acts">
        <button class="ruled" onclick={() => run(checkPlan)}>{t(lang, 'checkPlan')}</button>
        <button class="ruled" disabled={!canRestore()} onclick={() => run(restoreSave)}>{t(lang, 'restore')}</button>
        <button class="ruled quiet" onclick={() => run(clearPlan)}>{t(lang, 'clear')}</button>
      </div>
      <p class="note">{t(lang, 'saveWhat')}</p>
    {/if}
    <h3 class="lettered">{t(lang, 'howTo')}</h3>
    <ol>
      {#each rules(lang) as rule (rule)}<li>{rule}</li>{/each}
    </ol>
    <h3 class="lettered">{t(lang, 'pencilTitle')}</h3>
    <PencilGuide {lang} />
  </div>
</ewo-sheet>

<style>
  .body {
    display: grid;
    gap: 14px;
    padding: 4px 0 8px;
  }

  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .row span {
    display: grid;
  }

  .row b {
    font-size: 14px;
    font-weight: 600;
  }

  .row small,
  .note {
    margin: 0;
    font-size: 12.5px;
    line-height: 1.4;
    color: var(--ink-2);
  }

  .acts {
    display: grid;
    gap: 8px;
  }

  h3 {
    margin: 4px 0 -6px;
    font-size: 10.5px;
    letter-spacing: 0.16em;
    color: var(--ink-2);
  }

  ol {
    margin: 0;
    padding-left: 1.3em;
    display: grid;
    gap: 7px;
    font-size: 13px;
    line-height: 1.45;
    color: var(--ink-2);
  }
</style>
