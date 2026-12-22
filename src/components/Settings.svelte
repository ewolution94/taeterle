<!--
  Settings, the family's way (plans/settings-alignment.md): Folio's ewo-sheet, opened from the
  title block's ewo-settings-button. Täterle is light only — a floor plan is paper — so there is
  no theme; the language, what the app keeps, and then the feedback button. How to play is Help.svelte.
-->
<script lang="ts">
  import LanguageRow from './LanguageRow.svelte';
  import { i18n } from '../lib/i18n.svelte';
  import { t } from '../lib/i18n';

  let { open = $bindable(false) }: { open?: boolean } = $props();

  const lang = $derived(i18n.lang);
</script>

<ewo-sheet
  {open}
  label={t(lang, 'settings')}
  oncancel={() => (open = false)}
  onclose={() => (open = false)}
>
  <span slot="heading">{t(lang, 'settings')}</span>

  <section>
    <LanguageRow />
  </section>

  <div class="rule"></div>

  <section>
    <h3 class="label">{t(lang, 'privacy')}</h3>
    <p class="body">{t(lang, 'privacyText')}</p>
  </section>

  <!-- Bugs and ideas, to Dashboard; shows nothing until /_f.js has defined it. -->
  <section class="feedback">
    <ewo-feedback></ewo-feedback>
  </section>
</ewo-sheet>

<style>
  section {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 4px 0 8px;
  }

  .label {
    margin: 0;
    font-family: 'Archivo', var(--ewo-sans);
    font-variation-settings: 'wdth' 85;
    font-weight: 650;
    font-size: 10.5px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--ink-3);
  }

  .rule {
    height: 0;
    border-top: 0.5px solid var(--line);
    margin: 4px 0;
  }

  .body {
    margin: 0;
    font-size: 13px;
    line-height: 1.45;
    color: var(--ink-2);
  }

  .feedback {
    padding-top: 2px;
  }
</style>
