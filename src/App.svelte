<!-- Two places to be: the file (Home) and a case (CaseView). The shelf is read once, at the start. -->
<script lang="ts">
  import Home from './components/Home.svelte';
  import CaseView from './components/CaseView.svelte';
  import Settings from './components/Settings.svelte';
  import { game, openCase, type Shelf } from './lib/game.svelte';
  import { i18n } from './lib/i18n.svelte';

  let settings = $state(false);
  let failed = $state(false);

  const lang = $derived(i18n.lang);

  // The cases ship with the app (public/cases.json, built by `npm run cases`), so this is a read
  // from the same origin and the service worker has it offline.
  $effect(() => {
    void (async () => {
      try {
        const response = await fetch('/cases.json');
        if (!response.ok) throw new Error(String(response.status));
        game.shelf = (await response.json()) as Shelf;
        // A case opened from a link, so one can be shared: /#mirabeau-e1
        const asked = location.hash.replace('#', '');
        if (asked && game.shelf.cases.some((k) => k.id === asked)) openCase(asked);
      } catch {
        failed = true;
      }
    })();
  });

  // The case being worked on is in the address, so the phone's back gesture leaves it — but not
  // before the shelf is in: on a reload this effect runs first, and it would wipe the very case
  // the address was asking for.
  $effect(() => {
    if (!game.shelf) return;
    const id = game.caseId;
    const wanted = id ? `#${id}` : '';
    if (location.hash !== wanted) history.replaceState(null, '', wanted || location.pathname);
  });

  function onHashChange() {
    const asked = location.hash.replace('#', '');
    if (!asked) game.caseId = null;
    else if (game.shelf?.cases.some((k) => k.id === asked)) openCase(asked);
  }
</script>

<svelte:window onhashchange={onHashChange} />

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
    <CaseView {lang} />
  {:else}
    <Home {lang} onSettings={() => (settings = true)} />
  {/if}
{/if}

<Settings bind:open={settings} />

<style>
  .oops {
    padding-top: 80px;
    font-size: 14px;
    color: var(--ink-2);
    text-align: center;
  }
</style>
