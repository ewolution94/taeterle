<!--
  Naming the killer. A police line-up of everyone but the victim; one tap is the accusation. The wrong
  name and the near miss are answered here, the right one is Extra.svelte's.
-->
<script lang="ts">
  import Face from './Face.svelte';
  import { accuse, checkPlan, game, gotIt, rightNameWrongPlan, theCase, theScene } from '../lib/game.svelte';
  import { t, type Lang } from '../lib/i18n';

  let { open, lang, onClose }: { open: boolean; lang: Lang; onClose: () => void } = $props();

  const kase = $derived(theCase());
  const scene = $derived(theScene());
  const nearly = $derived(rightNameWrongPlan());
  /** Right, and the extra is out: the line-up stays as it was while its sheet goes down underneath. */
  const accused = $derived(scene && game.accused !== null && !gotIt() ? scene.cast[game.accused] : null);
  const title = $derived(t(lang, !accused ? 'whoWasIt' : nearly ? 'nearly' : 'wrong'));

  function onward() {
    if (nearly) {
      checkPlan();
      onClose();
    } else game.accused = null;
  }
</script>

{#if kase && scene}
  <ewo-sheet {open} wide label={t(lang, 'accuse')} oncancel={onClose}>
    <span slot="heading">{title}</span>
    {#if !accused}
      <p class="hint">{t(lang, 'accuseHint')}</p>
      <ul class={['lineup', { many: scene.cast.length > 7 }]} style:--across={scene.cast.length > 7 ? 4 : 3}>
        {#each scene.cast as person, who (person.name)}
          {#if who !== kase.victim}
            <li>
              <button class="plain person" onclick={() => accuse(who)}>
                <span class="shot"><Face face={person.face} /></span>
                <b class="lettered">{person.name}</b>
                <small>{lang === 'de' ? person.roleDe : person.roleEn}</small>
              </button>
            </li>
          {/if}
        {/each}
      </ul>
    {:else}
      <div class="verdict">
        <div class="mug"><Face face={accused.face} happy={!nearly} /></div>
        <div>
          <h2 class="lettered">{accused.name}</h2>
          <p class="why">{t(lang, nearly ? 'nearlyWhy' : 'wrongWhy')}</p>
        </div>
      </div>
      <button class="ruled primary wide" onclick={onward}>{t(lang, nearly ? 'checkPlan' : 'again')}</button>
    {/if}
  </ewo-sheet>
{/if}

<style>
  .hint,
  .why {
    margin: 0 0 12px;
    font-size: 14.5px;
    color: var(--ink-2);
    line-height: 1.4;
  }

  .why {
    margin: 0;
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

  /* The line-up, against the height lines on a station's wall. */
  .lineup {
    list-style: none;
    /* Out to the sheet's own edges. */
    margin: 0 calc(-1 * var(--ewo-space-5));
    padding: 12px 10px 8px;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px 4px;
    border-block: 1.4px solid var(--ink);
    background: repeating-linear-gradient(0deg, var(--line) 0 1px, transparent 1px 21px), var(--paper);
  }

  .person {
    width: 100%;
    display: grid;
    justify-items: center;
    gap: 1px;
    padding: 3px 2px 4px;
    text-align: center;
  }

  /* As large as the screen's width and height leave it, with up to three rows of people. */
  .shot {
    width: clamp(58px, min(22vw, var(--tall, 12.5svh)), 92px);
    aspect-ratio: 1;
  }

  /* Eight suspects are three rows on a phone. */
  .many {
    --tall: 9.2svh;
    row-gap: 7px;
  }

  .person b {
    margin-top: 6px;
    padding: 0 3px;
    font-size: 12px;
    font-variation-settings: 'wdth' 78;
    letter-spacing: 0.02em;
    line-height: 1.2;
    background: var(--paper);
  }

  .person small {
    padding: 0 3px;
    font-size: 12px;
    line-height: 1.2;
    color: var(--ink-2);
    background: var(--paper);
  }

  .mug {
    flex: none;
    width: clamp(96px, 29vw, 140px);
    aspect-ratio: 1;
    line-height: 0;
  }

  .wide {
    width: 100%;
  }

  @media (min-width: 640px) {
    .hint,
    .why {
      font-size: 16px;
    }

    .lineup {
      grid-template-columns: repeat(var(--across), minmax(0, 1fr));
      padding: 18px 18px 14px;
      gap: 16px 6px;
    }

    .shot {
      width: clamp(58px, 15svh, 128px);
    }

    .person :is(b, small) {
      font-size: 14.5px;
    }
  }

  /* A phone on its side: everybody in one row. */
  @media (min-width: 640px) and (max-height: 480px) {
    .hint {
      margin-bottom: 8px;
      font-size: 13.5px;
    }

    .lineup {
      grid-template-columns: repeat(auto-fit, minmax(70px, 1fr));
      padding: 10px 8px 6px;
    }

    .person :is(b, small) {
      font-size: 11.5px;
    }
  }
</style>
