<!-- What the pencil is for: the three taps, and one example of when to use it. In the help (Help.svelte), and on
     its own the first time somebody picks the pencil up (PencilSheet.svelte). -->
<script lang="ts">
  import Face from './Face.svelte';
  import { theCase, theScene } from '../lib/game.svelte';
  import { scenes } from '../../shared/scenes.mjs';
  import { t, type Lang } from '../lib/i18n';

  let { lang }: { lang: Lang } = $props();
  const scene = $derived(theScene());
  /** Somebody from this case for the example; on the map, anybody. */
  const someone = $derived(scene?.cast.find((_: unknown, who: number) => who !== theCase()?.victim) ?? scenes[0].cast[0]);

  const letters = $derived((scene?.cast ?? scenes[0].cast).filter((_: unknown, who: number) => who !== theCase()?.victim).slice(1, 3).map((p: { name: string }) => p.name.slice(0, 2)).join(' '));

  const TAPS = [
    { mark: 'names', name: 'pencilOnce', text: 'pencilOut' },
    { mark: 'out', name: 'pencilTwice', text: 'pencilMaybe' },
  ] as const;
</script>

{#snippet square(mark: string)}
  <span class="square" aria-hidden="true">
    {#if mark === 'out'}<i class="out">✕</i>{:else if mark === 'names'}<b class="names">{letters}</b>{/if}
  </span>
{/snippet}

<div class="guide">
  <p>{t(lang, 'pencilWhat')}</p>
  <ul>
    {#each TAPS as tap (tap.name)}
      <li>
        {@render square(tap.mark)}
        <span><b>{t(lang, tap.name)}</b>{t(lang, tap.text)}</span>
      </li>
    {/each}
  </ul>
  {#if someone}
    <div class="example">
      <div class="strip" aria-hidden="true">
        <b class="mono">3</b>
        {#each ['out', 'out', 'face', 'out', 'out'] as what, i (i)}
          {#if what === 'face'}<span class="square"><Face face={someone.face} size={30} /></span>{:else}{@render square(what)}{/if}
        {/each}
      </div>
      <p>{t(lang, 'pencilExample', { name: someone.name.split(' ')[0] })}</p>
    </div>
  {/if}
  <p>{t(lang, 'pencilBack')}</p>
</div>

<style>
  .guide {
    display: grid;
    gap: 13px;
    font-size: 13.5px;
    line-height: 1.45;
    color: var(--ink-2);
  }

  p,
  ul {
    margin: 0;
    padding: 0;
  }

  ul {
    list-style: none;
    display: grid;
    gap: 8px;
  }

  li {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  li b {
    display: block;
    font-weight: 600;
    color: var(--ink);
  }

  .square {
    flex: none;
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    background: #ecd9b4;
    border: 1px dashed rgb(25 29 34 / 0.55);
  }

  .square i {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: rgb(251 249 244 / 0.85);
    font-style: normal;
    font-weight: 600;
    font-size: 17px;
    line-height: 1;
  }

  .out {
    color: var(--red);
  }

  .square .names {
    padding: 1px 3px;
    border-radius: 3px;
    background: rgb(251 249 244 / 0.86);
    font-family: 'Archivo', var(--ewo-sans);
    font-variation-settings: 'wdth' 76;
    font-size: 13px;
    line-height: 1.2;
    color: var(--blue);
  }

  .example {
    display: grid;
    gap: 9px;
    padding: 12px;
    border: 1.3px solid var(--line);
    border-radius: 5px;
    background: var(--paper);
  }

  .strip {
    display: flex;
    align-items: center;
  }

  .strip b {
    width: 22px;
    font-weight: 500;
  }

  .strip .square + .square {
    border-left: 0;
  }
</style>
