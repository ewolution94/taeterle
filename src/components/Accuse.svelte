<!--
  Naming the killer. A line-up of everyone but the victim; one tap is the accusation. The verdict
  says *why*, because the room the victim was alone in is the whole answer.
-->
<script lang="ts">
  import { accuse, game, gotIt, revealSolution, rightNameWrongPlan, theCase, theScene } from '../lib/game.svelte';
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

  const initials = (name: string) => {
    const parts = name.split(' ').filter(Boolean);
    return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : name.slice(0, 2)).toUpperCase();
  };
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
                  <span class="av lettered">{initials(person.name)}</span>
                  <span class="who">
                    <b>{person.name}</b>
                    <small>{lang === 'de' ? person.roleDe : person.roleEn}</small>
                  </span>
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
        <h2 class="lettered">{accused.name}</h2>
        <p class="why">
          {right ? t(lang, 'because', { room: roomName }) : nearly ? t(lang, 'nearlyWhy') : t(lang, 'wrongWhy')}
        </p>
        <div class="acts">
          {#if right}
            <button
              class="ruled"
              onclick={() => {
                revealSolution();
                onClose();
              }}>{t(lang, 'revealPlan')}</button
            >
            <button class="ruled primary" onclick={onClose}>{t(lang, 'done')}</button>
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

  .lineup {
    list-style: none;
    margin: 0 0 12px;
    padding: 0;
    display: grid;
    gap: 1px;
  }

  .person {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 4px;
    border-bottom: 0.5px solid var(--line);
    text-align: left;
  }

  .av {
    flex: 0 0 auto;
    width: 30px;
    height: 30px;
    display: grid;
    place-items: center;
    border-radius: 3px;
    background: var(--ink);
    color: var(--paper);
    font-size: 11px;
    font-variation-settings: 'wdth' 86;
  }

  .who {
    display: grid;
  }

  .who b {
    font-size: 14px;
    font-weight: 600;
  }

  .who small {
    font-size: 11.5px;
    color: var(--ink-3);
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
    display: flex;
    gap: 8px;
  }

  .acts :global(button) {
    flex: 1;
  }

  .wide {
    width: 100%;
  }
</style>
