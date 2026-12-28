<!-- What a tap on an empty square asks when nobody is picked: who could have stood here? A small card
     beside the square, open for as many names as you like; a tap anywhere else puts it away. -->
<script lang="ts">
  import Face from './Face.svelte';
  import { closeNotes, crossOut, game, theCase, theScene, toggleNote } from '../lib/game.svelte';
  import { COLS } from '../../shared/clues.mjs';
  import { inOrder } from '../../shared/play.mjs';
  import { t, type Lang } from '../lib/i18n';

  let { lang, cell, square }: { lang: Lang; cell: number; square: HTMLElement } = $props();

  const kase = $derived(theCase());
  const scene = $derived(theScene());
  const noted = $derived(game.who[cell] ?? []);
  const where = $derived(scene ? `${COLS[cell % scene.n]}${Math.floor(cell / scene.n) + 1}` : '');

  let card = $state<HTMLElement>();

  $effect(() => {
    if (!card) return;
    card.showPopover();
    const at = square.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = card;
    const left = Math.max(8, Math.min(innerWidth - w - 8, at.left + at.width / 2 - w / 2));
    const below = at.bottom + 8 + h < innerHeight - 8;
    card.style.left = `${left}px`;
    card.style.top = `${below ? at.bottom + 8 : Math.max(8, at.top - h - 8)}px`;
    card.style.transformOrigin = `${at.left + at.width / 2 - left}px ${below ? 0 : h}px`;
  });
</script>

{#if scene && kase}
  <div
    class={['card', { many: scene.cast.length > 8 }]}
    popover="auto"
    bind:this={card}
    role="dialog"
    aria-label={`${where}: ${t(lang, 'noteAsk')}`}
    ontoggle={(e) => (e as ToggleEvent).newState === 'closed' && closeNotes(cell)}
  >
    <p><b>{t(lang, 'noteAsk')}</b><span class="mono">{where}</span></p>
    <div class="who">
      {#each inOrder(scene.cast.length, kase.victim) as who (who)}
        {@const person = scene.cast[who]}
        {#if (game.hidden || who !== kase.victim) && game.at[who] < 0}
          <button class="plain" aria-pressed={noted.includes(who)} onclick={() => toggleNote(cell, who)}>
            <span class="face"><Face face={person.face} /></span>
            <small class="lettered">{person.name.split(' ')[0]}</small>
          </button>
        {/if}
      {/each}
      <button class="plain" aria-pressed={game.marks[cell] === 'out'} onclick={() => crossOut(cell)}>
        <span class="face none">✕</span>
        <small class="lettered">{t(lang, 'noteNobody')}</small>
      </button>
    </div>
  </div>
{/if}

<style>
  .card {
    position: fixed;
    inset: auto;
    margin: 0;
    width: 264px;
    padding: 10px;
    background: var(--sheet);
    color: var(--ink);
    border: 1.4px solid var(--ink);
    border-radius: 6px;
    box-shadow: 0 12px 28px -8px rgb(25 29 34 / 0.55);
    animation: open 150ms cubic-bezier(0.2, 0.9, 0.3, 1) backwards;
  }

  @keyframes open {
    from {
      opacity: 0;
      transform: scale(0.86);
    }
  }

  p {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    margin: 0 2px 8px;
    font-size: 13.5px;
    line-height: 1.3;
  }

  p span {
    font-size: 12px;
    color: var(--ink-2);
    white-space: nowrap;
  }

  .who {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 4px;
  }

  /* Eight suspects (nine people when the victim has to be placed) and "nobody" are two rows of five, not a third row for one. */
  .many {
    width: 312px;
  }

  .many .who {
    grid-template-columns: repeat(5, 1fr);
  }

  button {
    display: grid;
    justify-items: center;
    gap: 3px;
    padding: 6px 2px 4px;
    border-radius: 5px;
  }

  button[aria-pressed='true'] {
    background: #d9e6ee;
    box-shadow: inset 0 0 0 1.5px var(--blue);
  }

  @media (hover: hover) {
    button:not([aria-pressed='true']):hover {
      background: var(--lit);
    }
  }

  .face {
    width: 38px;
    height: 38px;
    line-height: 0;
  }

  .none {
    display: grid;
    place-items: center;
    border: 1.5px dashed var(--red);
    border-radius: 50%;
    color: var(--red);
    font-size: 19px;
    font-weight: 600;
    line-height: 1;
  }

  small {
    max-width: 100%;
    font-size: 10.5px;
    font-variation-settings: 'wdth' 72;
    letter-spacing: 0;
    line-height: 1.2;
    overflow: hidden;
  }
</style>
