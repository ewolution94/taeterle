<!--
  Naming the killer. A police line-up of everyone but the victim; one tap is the accusation. The wrong
  name and the near miss are answered here, the right one is Extra.svelte's.
-->
<script lang="ts">
  import Face from './Face.svelte';
  import { accuse, game, rightNameWrongPlan, theCase, theScene } from '../lib/game.svelte';
  import { t, type Lang } from '../lib/i18n';

  let { lang, onClose }: { lang: Lang; onClose: () => void } = $props();

  const kase = $derived(theCase());
  const scene = $derived(theScene());
  const nearly = $derived(rightNameWrongPlan());
</script>

{#if kase && scene}
  <div class="sheetwrap">
    <div class="card" role="dialog" aria-modal="true" aria-label={t(lang, 'accuse')}>
      {#if game.accused === null}
        <h2 class="lettered">{t(lang, 'whoWasIt')}</h2>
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
        <button class="ruled quiet wide" onclick={onClose}>{t(lang, 'back')}</button>
      {:else}
        {@const accused = scene.cast[game.accused]}
        <p class={['stamp', 'lettered', { right: nearly, wrong: !nearly }]}>
          {nearly ? t(lang, 'nearly') : t(lang, 'wrong')}
        </p>
        <div class="mug"><Face face={accused.face} happy={!nearly} /></div>
        <h2 class="lettered">{accused.name}</h2>
        <p class="why">
          {nearly ? t(lang, 'nearlyWhy') : t(lang, 'wrongWhy')}
        </p>
        <div class="acts">
          <button
            class="ruled primary"
            onclick={() => {
              game.accused = null;
              if (nearly) onClose();
            }}>{nearly ? t(lang, 'checkPlan') : t(lang, 'again')}</button
          >
          <button class="ruled quiet" onclick={onClose}>{t(lang, 'back')}</button>
        </div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .sheetwrap {
    position: fixed;
    inset: 0;
    z-index: 40;
    display: grid;
    place-items: end center;
    padding: 16px 12px calc(16px + env(safe-area-inset-bottom));
  }

  .sheetwrap::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: 0;
    background: color-mix(in oklab, #191d22 34%, transparent);
    backdrop-filter: blur(2.5px);
    mask-image: var(--shade);
    animation: dim 200ms ease-out backwards;
  }

  @keyframes dim {
    from {
      opacity: 0;
    }
  }

  .card {
    width: 100%;
    max-width: 460px;
    background: var(--sheet);
    border: 1.6px solid var(--ink);
    border-radius: 5px;
    padding: 16px 16px 14px;
    max-height: calc(100dvh - 40px);
    overflow: auto;
  }

  h2 {
    margin: 0 0 4px;
    font-size: 23px;
    font-variation-settings: 'wdth' 88;
    letter-spacing: 0.02em;
  }

  .hint,
  .why {
    margin: 0 0 12px;
    font-size: 14.5px;
    color: var(--ink-2);
    line-height: 1.4;
  }

  /* The line-up, against the height lines on a station's wall. */
  .lineup {
    list-style: none;
    margin: 0 -16px 14px;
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
    float: right;
    width: clamp(104px, 32vw, 150px);
    margin: 2px 2px 8px 14px;
    line-height: 0;
  }

  .stamp {
    display: inline-block;
    margin: 0 0 8px;
    padding: 3px 9px;
    font-size: 10.5px;
    letter-spacing: 0.16em;
    border: 1.4px solid currentColor;
    border-radius: 3px;
    transform: rotate(-1.6deg);
  }

  .stamp.right {
    color: var(--blue);
  }

  .stamp.wrong {
    color: var(--red);
  }

  .acts {
    clear: both;
    display: flex;
    gap: 8px;
  }

  .acts :global(button) {
    flex: 1;
  }

  .wide {
    width: 100%;
  }

  @media (min-width: 640px) {
    .sheetwrap {
      align-items: center;
      align-content: center;
    }

    .card {
      max-width: 680px;
      padding: 24px 26px 22px;
    }

    h2 {
      font-size: 28px;
    }

    .hint,
    .why {
      font-size: 16px;
    }

    .lineup {
      grid-template-columns: repeat(var(--across), minmax(0, 1fr));
      margin-inline: -26px;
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

  /* A phone on its side: everybody in one row, or the button falls off the screen. */
  @media (min-width: 640px) and (max-height: 480px) {
    .card {
      max-width: 820px;
      padding: 12px 18px;
    }

    h2 {
      font-size: 20px;
    }

    .hint {
      margin-bottom: 8px;
      font-size: 13.5px;
    }

    .lineup {
      grid-template-columns: repeat(auto-fit, minmax(70px, 1fr));
      margin: 0 -18px 10px;
      padding: 10px 8px 6px;
    }

    .person :is(b, small) {
      font-size: 11.5px;
    }
  }
</style>
