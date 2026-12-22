<!-- The answer to a wrong name, and to a right one on a plan that can't be. The naming itself happens on
     the plan and the cards (`game.naming`); the right name on the right plan is Extra.svelte's. -->
<script lang="ts">
  import Face from './Face.svelte';
  import { checkPlan, game, gotIt, startNaming, rightNameWrongPlan, theScene } from '../lib/game.svelte';
  import { t, type Lang } from '../lib/i18n';

  let { lang }: { lang: Lang } = $props();

  const scene = $derived(theScene());
  const open = $derived(game.accused !== null && !gotIt());
  /** Who it was about, kept while the sheet goes down. */
  let last = $state({ who: 0, nearly: false });
  $effect.pre(() => {
    if (open && game.accused !== null) last = { who: game.accused, nearly: rightNameWrongPlan() };
  });

  const close = () => (game.accused = null);

  function onward() {
    close();
    if (last.nearly) checkPlan();
    else startNaming();
  }
</script>

{#if scene}
  {@const accused = scene.cast[last.who]}
  {@const title = t(lang, last.nearly ? 'nearly' : 'wrong')}
  <ewo-sheet {open} label={title} oncancel={() => game.accused !== null && !gotIt() && close()}>
    <span slot="heading">{title}</span>
    <div class="verdict">
      <div class="mug"><Face face={accused.face} happy={!last.nearly} /></div>
      <div>
        <h2 class="lettered">{accused.name}</h2>
        <p>{t(lang, last.nearly ? 'nearlyWhy' : 'wrongWhy')}</p>
      </div>
    </div>
    <button class="ruled primary" onclick={onward}>{t(lang, last.nearly ? 'checkPlan' : 'again')}</button>
  </ewo-sheet>
{/if}

<style>
  p {
    margin: 0;
    font-size: 14.5px;
    color: var(--ink-2);
    line-height: 1.4;
  }

  h2 {
    margin: 0 0 6px;
    font-size: 21px;
    font-variation-settings: 'wdth' 84;
    letter-spacing: 0.02em;
    line-height: 1.15;
  }

  .verdict {
    display: flex;
    align-items: center;
    gap: 16px;
    margin: 4px 0 16px;
  }

  .mug {
    flex: none;
    width: clamp(96px, 29vw, 140px);
    aspect-ratio: 1;
    line-height: 0;
  }

  .primary {
    width: 100%;
  }
</style>
