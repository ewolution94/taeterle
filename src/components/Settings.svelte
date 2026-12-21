<!--
  Settings, the family's way (plans/settings-alignment.md): Folio's ewo-sheet, opened from the
  title block's ewo-settings-button. Täterle is light only — a floor plan is paper — so there is
  no theme; the language, the rules and what the app keeps, and then the feedback button.
-->
<script lang="ts">
  import { themeShift } from '../../vendor/ewo/elements/theme-shift.js';
  import { i18n, langFor, setLanguage, type LangChoice } from '../lib/i18n.svelte';
  import { rules, t } from '../lib/i18n';

  let { open = $bindable(false) }: { open?: boolean } = $props();

  const lang = $derived(i18n.lang);

  function pickLanguage(next: LangChoice) {
    if (next === i18n.choice) return;
    if (langFor(next) === i18n.lang) setLanguage(next);
    else themeShift(() => setLanguage(next));
  }
</script>

<ewo-sheet
  {open}
  label={t(lang, 'settings')}
  oncancel={() => (open = false)}
  onclose={() => (open = false)}
>
  <span slot="heading">{t(lang, 'settings')}</span>

  <section>
    <div class="row">
      <span class="name">{t(lang, 'language')}</span>
      <ewo-segmented
        stretch
        value={i18n.choice}
        label={t(lang, 'language')}
        onchange={(event) => pickLanguage(event.detail.value as LangChoice)}
      >
        <option value="de">Deutsch</option>
        <option value="en">English</option>
      </ewo-segmented>
    </div>
  </section>

  <div class="rule"></div>

  <section>
    <h3 class="label">{t(lang, 'howTo')}</h3>
    <ol class="rules">
      {#each rules(lang) as rule (rule)}
        <li>{rule}</li>
      {/each}
    </ol>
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

  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .name {
    font-size: 13.5px;
    font-weight: 600;
  }

  .rule {
    height: 0;
    border-top: 0.5px solid var(--line);
    margin: 4px 0;
  }

  .rules {
    margin: 0;
    padding-left: 1.2em;
    display: grid;
    gap: 7px;
    font-size: 13px;
    line-height: 1.45;
    color: var(--ink-2);
  }

  .rules li::marker {
    color: var(--red);
    font-family: var(--ewo-mono);
    font-size: 11px;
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
