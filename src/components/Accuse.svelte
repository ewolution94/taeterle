<!--
  Naming the killer. A police line-up of everyone but the victim; one tap is the accusation. The verdict
  says *why*, because the room the victim was alone in is the whole answer.
-->
<script lang="ts">
  import Face from './Face.svelte';
  import { accuse, game, gotIt, rightNameWrongPlan, theCase, theScene } from '../lib/game.svelte';
  import { goHome } from '../lib/leave.svelte';
  import { t, type Lang } from '../lib/i18n';

  let { lang, onClose }: { lang: Lang; onClose: () => void } = $props();

  const kase = $derived(theCase());
  const scene = $derived(theScene());
  const right = $derived(gotIt());
  const nearly = $derived(rightNameWrongPlan());
  const roomName = $derived.by(() => {
    if (!scene || !kase) return '';
    const room = scene.rooms[scene.room[kase.solution[kase.victim]]];
    return lang === 'de' ? room.de : room.en;
  });
</script>

{#if kase && scene}
  <div class="sheetwrap">
    <div class="card" role="dialog" aria-modal="true" aria-label={t(lang, 'accuse')}>
      {#if game.accused === null}
        <h2 class="lettered">{t(lang, 'whoWasIt')}</h2>
        <p class="hint">{t(lang, 'accuseHint')}</p>
        <ul class="lineup">
          {#each scene.cast as person, who (person.name)}
            {#if who !== kase.victim}
              <li>
                <button class="plain person" onclick={() => accuse(who)}>
                  <Face face={person.face} size={66} />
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
        <p class={['stamp', 'lettered', { right: right || nearly, wrong: !right && !nearly }]}>
          {right ? t(lang, 'right') : nearly ? t(lang, 'nearly') : t(lang, 'wrong')}
        </p>
        <div class="mug"><Face face={accused.face} size={104} happy={!right && !nearly} /></div>
        <h2 class="lettered">{accused.name}</h2>
        <p class="why">
          {right ? t(lang, 'because', { room: roomName }) : nearly ? t(lang, 'nearlyWhy') : t(lang, 'wrongWhy')}
        </p>
        <div class="acts">
          {#if right}
            <button class="ruled quiet" onclick={onClose}>{t(lang, 'seePlan')}</button>
            <button class="ruled primary" onclick={goHome}>{t(lang, 'done')}</button>
          {:else}
            <button
              class="ruled primary"
              onclick={() => {
                game.accused = null;
                if (nearly) onClose();
              }}>{nearly ? t(lang, 'checkPlan') : t(lang, 'again')}</button
            >
            <button class="ruled quiet" onclick={onClose}>{t(lang, 'back')}</button>
          {/if}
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
    background: color-mix(in oklab, #191d22 34%, transparent);
    backdrop-filter: blur(2.5px);
    padding: 16px 12px calc(16px + env(safe-area-inset-bottom));
  }

  .card {
    width: 100%;
    max-width: 440px;
    background: var(--sheet);
    border: 1.6px solid var(--ink);
    border-radius: 5px;
    padding: 16px 16px 14px;
    max-height: calc(100dvh - 40px);
    overflow: auto;
  }

  h2 {
    margin: 0 0 4px;
    font-size: 19px;
    font-variation-settings: 'wdth' 88;
    letter-spacing: 0.02em;
  }

  .hint,
  .why {
    margin: 0 0 12px;
    font-size: 13px;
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

  .person b {
    margin-top: 6px;
    padding: 0 3px;
    font-size: 10.5px;
    font-variation-settings: 'wdth' 78;
    letter-spacing: 0.02em;
    line-height: 1.2;
    background: var(--paper);
  }

  .person small {
    padding: 0 3px;
    font-size: 10.5px;
    line-height: 1.2;
    color: var(--ink-2);
    background: var(--paper);
  }

  .mug {
    float: right;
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
  }

  /* A phone on its side: everybody in one row, or the button falls off the screen. */
  @media (min-width: 640px) and (max-height: 480px) {
    .card {
      max-width: 700px;
    }

    .lineup {
      grid-template-columns: repeat(auto-fit, minmax(96px, 1fr));
    }
  }
</style>
