<!-- Two places to be: the file (Home) and a case (CaseView). The shelf is read once, at the start. -->
<script lang="ts">
  import Home from './components/Home.svelte';
  import CaseView from './components/CaseView.svelte';
  import Guide from './components/Guide.svelte';
  import Settings from './components/Settings.svelte';
  import { game, openIsland, openShelf, type Shelf } from './lib/game.svelte';
  import { arrive, onPopState } from './lib/leave.svelte';
  import { seasons } from './lib/seasons.svelte';
  import { i18n } from './lib/i18n.svelte';

  let settings = $state(false);
  let help = $state(false);
  let failed = $state(false);

  const lang = $derived(i18n.lang);

  // The cases ship with the app (public/cases.json, built by `npm run cases`), so this is a read
  // from the same origin and the service worker has it offline. A connection that drops right then
  // gets another go, and the message is gone as soon as one works.
  $effect(() => {
    let tries = 0;
    let again: ReturnType<typeof setTimeout>;
    async function load() {
      clearTimeout(again);
      try {
        const response = await fetch('/cases.json');
        if (!response.ok) throw new Error(String(response.status));
        const shelf = (await response.json()) as Shelf;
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
