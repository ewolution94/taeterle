<!-- What a case needs now and then: the help, checking, going back to the save point, starting over,
     the language. The rules are a sheet of their own (Help.svelte). -->
<script lang="ts">
  import LanguageRow from './LanguageRow.svelte';
  import { canRestore, checkPlan, clearPlan, game, restoreSave, setAssist } from '../lib/game.svelte';
  import { t, type Lang } from '../lib/i18n';

  let { open = $bindable(false), lang, onHelp }: { open?: boolean; lang: Lang; onHelp: () => void } = $props();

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
    <div class="foot">
      <LanguageRow />
      <button class="ruled quiet" onclick={() => run(onHelp)}>{t(lang, 'howTo')}</button>
    </div>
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

  .foot {
    display: grid;
    gap: 14px;
    padding-top: 14px;
    border-top: 1px solid var(--line);
  }
</style>
