<!--
  Settings, the family's way (plans/settings-alignment.md): Folio's ewo-sheet, the same one from the map
  and from a case, where what belongs to the case comes first. Täterle is light only — a floor plan is
  paper — so there is no theme; the help, the language, what the app keeps, and then the feedback
  button. How to play is Guide.svelte.
-->
<script lang="ts">
  import LanguageRow from './LanguageRow.svelte';
  import { i18n } from '../lib/i18n.svelte';
  import type { Help } from '../lib/defaults';
  import { checkPlan, game, setHelp, setPlaceVictim } from '../lib/game.svelte';
  import { t } from '../lib/i18n';
  import { toast } from '../../vendor/ewo/elements/toaster.js';

  let { open = $bindable(false), onHelp }: { open?: boolean; onHelp: () => void } = $props();

  const lang = $derived(i18n.lang);

  function check() {
    open = false;
    const { broken, clash, complete } = checkPlan();
    const wrong = [clash && t(lang, 'clash'), broken && (broken === 1 ? t(lang, 'brokenOne') : t(lang, 'brokenMany', { n: broken }))].filter(Boolean);
    if (wrong.length) toast(wrong.join(' '), { tone: 'bad', duration: 3600 + 1200 * (wrong.length - 1) });
    else toast(t(lang, complete ? 'planRight' : 'soFar'), { tone: 'ok', duration: 3600 });
  }

  function help() {
    open = false;
    onHelp();
  }
</script>

<ewo-sheet
  {open}
  label={t(lang, 'settings')}
  oncancel={() => (open = false)}
  onclose={() => (open = false)}
>
  <span slot="heading">{t(lang, 'settings')}</span>

  {#if game.caseId}
    <section>
      <h3 class="label">{t(lang, 'thisCase')}</h3>
      <div class="acts">
        {#if !game.closed}<button class="ruled" onclick={check}>{t(lang, 'checkPlan')}</button>{/if}
        <button class="ruled" onclick={help}>{t(lang, 'howTo')}</button>
      </div>
    </section>
    <div class="rule"></div>
  {/if}

  <section>
    <div class="aid">
      <b>{t(lang, 'aid')}</b>
      <ewo-segmented stretch value={game.help} label={t(lang, 'aid')} onchange={(event) => setHelp(event.detail.value as Help)}>
        <option value="full">{t(lang, 'aidFull')}</option>
        <option value="rules">{t(lang, 'aidRules')}</option>
        <option value="none">{t(lang, 'aidNone')}</option>
      </ewo-segmented>
      <small>{t(lang, game.help === 'full' ? 'aidFullWhat' : game.help === 'rules' ? 'aidRulesWhat' : 'aidNoneWhat')}</small>
    </div>
    <ewo-switch row checked={game.placeVictim} onchange={(event) => setPlaceVictim(event.detail.checked)}>
      <b>{t(lang, 'placeVictim')}</b>
      <span slot="hint">{t(lang, 'placeVictimWhat')}</span>
    </ewo-switch>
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

  .acts {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
    gap: 8px;
  }

  .aid {
    display: grid;
    gap: 8px;
  }

  .aid b {
    font-size: 14px;
    font-weight: 600;
  }

  /* Room for the longest of the three, so nothing below moves. */
  .aid small {
    min-height: 4.2em;
    font-size: 12.5px;
    line-height: 1.4;
    color: var(--ink-2);
  }

  ewo-switch b {
    font-size: 14px;
    font-weight: 600;
  }

  ewo-switch span {
    color: var(--ink-2);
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
