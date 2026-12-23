<!-- How to play, on its own: the rules and the pencil. From the map's "?" and from a case. -->
<script lang="ts">
  import PencilGuide from './PencilGuide.svelte';
  import Glyph from './Glyph.svelte';
  import { SEATS } from '../../shared/clues.mjs';
  import { rules, t, type Lang } from '../lib/i18n';

  let { open = $bindable(false), lang }: { open?: boolean; lang: Lang } = $props();
</script>

<ewo-sheet {open} label={t(lang, 'howTo')} oncancel={() => (open = false)} onclose={() => (open = false)}>
  <span slot="heading">{t(lang, 'howTo')}</span>
  <div class="body">
    <ol>
      {#each rules(lang) as rule, i (rule)}
        <li>
          {rule}
          {#if i === 1}<span class="seats" aria-hidden="true">{#each Object.values(SEATS) as seat (seat.icon)}<Glyph name={seat.icon} size={30} line={1.2} />{/each}</span>{/if}
        </li>
      {/each}
    </ol>
    <h3>{t(lang, 'pencilTitle')}</h3>
    <PencilGuide {lang} />
  </div>
</ewo-sheet>

<style>
  .body {
    display: grid;
    gap: 14px;
    padding: 4px 0 8px;
  }

  h3 {
    margin: 4px 0 -4px;
    padding-top: 16px;
    border-top: 1px solid var(--line);
    font-size: 16px;
    font-weight: 600;
  }

  ol {
    margin: 0;
    padding-left: 1.4em;
    display: grid;
    gap: 9px;
    font-size: 14px;
    line-height: 1.45;
    color: var(--ink-2);
  }

  .seats {
    display: flex;
    gap: 12px;
    margin-top: 7px;
  }

  li::marker {
    color: var(--red);
    font-family: var(--ewo-mono);
    font-size: 12px;
  }
</style>
