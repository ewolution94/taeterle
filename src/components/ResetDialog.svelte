<!-- The round arrow in the header: back to the saved game, when there is one to go back to, or all the
     way to an empty plan. Undo takes either back. -->
<script lang="ts">
  import Ask from './Ask.svelte';
  import { canClear, canRestore, clearPlan, restoreSave } from '../lib/game.svelte';
  import { t, type Lang } from '../lib/i18n';

  let { open = $bindable(false), lang }: { open?: boolean; lang: Lang } = $props();

  /** What it offered when it opened: the answer changes the plan while the sheet is still going down. */
  let saved = $state(false);
  $effect.pre(() => {
    if (open) saved = canRestore();
  });

  function run(action: () => void) {
    open = false;
    action();
  }
</script>

<Ask {open} title={t(lang, 'resetTitle')} body={t(lang, saved ? 'resetBody' : 'clearBody')} onstay={() => (open = false)}>
  {#if saved}
    <button class="ruled primary" onclick={() => run(restoreSave)}>{t(lang, 'restore')}</button>
  {/if}
  <button class={['ruled', saved ? 'quiet' : 'primary']} disabled={open && !canClear()} onclick={() => run(clearPlan)}>{t(lang, 'clear')}</button>
</Ask>
