<!-- The family's Deutsch/English switch, in the settings and in a case's menu. -->
<script lang="ts">
  import { themeShift } from '../../vendor/ewo/elements/theme-shift.js';
  import { i18n, langFor, setLanguage, type LangChoice } from '../lib/i18n.svelte';
  import { t } from '../lib/i18n';

  const lang = $derived(i18n.lang);

  function pick(next: LangChoice) {
    if (next === i18n.choice) return;
    if (langFor(next) === i18n.lang) setLanguage(next);
    else themeShift(() => setLanguage(next));
  }
</script>

<div class="row">
  <span class="name">{t(lang, 'language')}</span>
  <ewo-segmented stretch value={i18n.choice} label={t(lang, 'language')} onchange={(event) => pick(event.detail.value as LangChoice)}>
    <option value="de">Deutsch</option>
    <option value="en">English</option>
  </ewo-segmented>
</div>

<style>
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .name {
    font-size: 14px;
    font-weight: 600;
  }
</style>
