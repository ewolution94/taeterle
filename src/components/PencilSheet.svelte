<!-- The pencil's guide on its own: opens by itself the first time somebody picks the pencil up. -->
<script lang="ts">
  import PencilGuide from './PencilGuide.svelte';
  import { t, type Lang } from '../lib/i18n';

  let { open = $bindable(false), lang }: { open?: boolean; lang: Lang } = $props();
</script>

<ewo-sheet {open} label={t(lang, 'pencilTitle')} oncancel={() => (open = false)} onclose={() => (open = false)}>
  <span slot="heading">{t(lang, 'pencilTitle')}</span>
  <div class="body">
    <PencilGuide {lang} />
    <button class="ruled primary" onclick={() => (open = false)}>{t(lang, 'pencilGo')}</button>
  </div>
</ewo-sheet>

<style>
  .body {
    display: grid;
    gap: 16px;
    padding: 4px 0 8px;
  }
</style>
