<!-- Two places to be: the file (Home) and a case (CaseView). The shelf is read once, at the start. -->
<script lang="ts">
  import Home from './components/Home.svelte';
  import CaseView from './components/CaseView.svelte';
  import Guide from './components/Guide.svelte';
  import Settings from './components/Settings.svelte';
  import { closeIsland, game, openIsland, openShelf, theCase, type Shelf } from './lib/game.svelte';
  import { arrive, goHome, onPopState } from './lib/leave.svelte';
  import { outdated, seasons } from './lib/seasons.svelte';
  import { toast } from '../vendor/ewo/elements/toaster.js';
  import { t } from './lib/i18n';
  import { i18n } from './lib/i18n.svelte';

  let settings = $state(false);
  let help = $state(false);
  let failed = $state(false);

  const lang = $derived(i18n.lang);

  /** Dashboard has another code than the one this device got in with: back to town, with a word about it. */
  async function door() {
    if (!(await outdated())) return;
    if (theCase()?.cast) goHome();
    closeIsland();
    toast(t(lang, 'codeOld'), { tone: 'neutral', duration: 6000 });
  }

  // An installed app can stay open for days, so coming back to it asks as well; a case in hand is left alone.
  $effect(() => {
    const back = () => document.visibilityState === 'visible' && game.shelf && !theCase()?.cast && void door();
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  });

  // The cases ship with the app (public/cases.json, built by `npm run cases`), so this is a read
  // from the same origin and the service worker has it offline. A connection that drops right then
  // gets another go, and the message is gone as soon as one works.
  $effect(() => {
    let tries = 0;
    let again: ReturnType<typeof setTimeout>;
    // Asked beside the cases, and hardly waited for: a slow answer shuts the island when it comes.
    const asked = door();
    async function load() {
      clearTimeout(again);
      try {
        const response = await fetch('/cases.json');
        if (!response.ok) throw new Error(String(response.status));
        const shelf = (await response.json()) as Shelf;
        if (game.shelf) return;
        await Promise.race([asked, new Promise((go) => setTimeout(go, 700))]);
        if (game.shelf) return;
        openShelf(shelf);
        failed = false;
        // Without them the island opens in town; the ferry asks for them again.
        if (seasons.open && !(await openIsland())) seasons.place = 'town';
      } catch {
        failed = ++tries > 1;
        again = setTimeout(load, Math.min(1000 * 2 ** (tries - 1), 30_000));
        return;
      }
      removeEventListener('online', load);
      // A case opened from a link, so one can be shared: /#mirabeau-e1
      arrive();
    }
    addEventListener('online', load);
    void load();
    return () => {
      clearTimeout(again);
      removeEventListener('online', load);
    };
  });
</script>

<svelte:window onpopstate={onPopState} />

{#if failed}
  <div class="sheet oops">
    <p>
      {lang === 'de'
        ? 'Die Fälle lassen sich gerade nicht laden. Neu laden hilft meistens.'
        : 'The cases won’t load just now. Reloading usually does it.'}
    </p>
  </div>
{:else if game.shelf}
  {#if game.caseId}
    <!-- A new case is a new screen: nothing open or picked carries over from the last one. -->
    {#key game.caseId}<CaseView {lang} still={settings || help} onSettings={() => (settings = true)} onHelp={() => (help = true)} />{/key}
  {:else}
    <Home {lang} still={settings || help} onSettings={() => (settings = true)} onHelp={() => (help = true)} />
  {/if}
{/if}

<Settings bind:open={settings} onHelp={() => (help = true)} />
<Guide {lang} bind:open={help} />

<style>
  .oops {
    padding-top: 80px;
    font-size: 14px;
    color: var(--ink-2);
    text-align: center;
  }
</style>
