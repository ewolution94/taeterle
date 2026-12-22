<!--
  "Leave the case?": asked when a way out would lose moves that aren't saved (src/lib/leave.svelte.ts),
  as Fundus asks. Saving is the first answer.
-->
<script lang="ts">
  import Ask from './Ask.svelte';
  import { answer, leave } from '../lib/leave.svelte';
  import { placedCount, game } from '../lib/game.svelte';
  import { t, type Lang } from '../lib/i18n';

  let { lang }: { lang: Lang } = $props();
</script>

<Ask
  open={leave.asking}
  title={t(lang, 'leaveTitle')}
  body={t(lang, 'leaveBody', { n: placedCount(), total: game.at.length })}
  onstay={() => answer('stay')}
>
  <button class="ruled primary" onclick={() => answer('save')}>{t(lang, 'leaveSave')}</button>
  <button class="ruled quiet drop" onclick={() => answer('drop')}>{t(lang, 'leaveDrop')}</button>
</Ask>

<style>
  .ruled.quiet.drop {
    color: var(--red);
  }
</style>
