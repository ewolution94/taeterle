<!--
  "Leave the case?": asked when a way out would lose moves that aren't saved (src/lib/leave.svelte.ts),
  as Fundus asks. Saving is the first answer and has the focus; Esc and a tap beside the card stay.
-->
<script lang="ts">
  import { answer, leave } from '../lib/leave.svelte';
  import { placedCount, game } from '../lib/game.svelte';
  import { lockScroll } from '../../vendor/ewo/elements/scroll-lock.js';
  import { t, type Lang } from '../lib/i18n';

  let { lang }: { lang: Lang } = $props();
  let dialog = $state<HTMLDialogElement>();
  let first = $state<HTMLButtonElement>();

  $effect(() => {
    if (!dialog || !leave.asking) return;
    dialog.showModal();
    first?.focus();
    const unlock = lockScroll();
    return () => {
      unlock();
      if (dialog?.open) dialog.close();
    };
  });
</script>

<dialog
  bind:this={dialog}
  aria-labelledby="leave-title"
  aria-describedby="leave-body"
  oncancel={(e) => {
    e.preventDefault();
    answer('stay');
  }}
  onclick={(e) => e.target === dialog && answer('stay')}
>
  {#if leave.asking}
    <div class="card">
      <h2 id="leave-title" class="lettered">{t(lang, 'leaveTitle')}</h2>
      <p id="leave-body">{t(lang, 'leaveBody', { n: placedCount(), total: game.at.length })}</p>
      <button class="ruled primary" bind:this={first} onclick={() => answer('save')}>{t(lang, 'leaveSave')}</button>
      <div class="acts">
        <button class="ruled quiet" onclick={() => answer('stay')}>{t(lang, 'leaveStay')}</button>
        <button class="ruled quiet drop" onclick={() => answer('drop')}>{t(lang, 'leaveDrop')}</button>
      </div>
    </div>
  {/if}
</dialog>

<style>
  dialog {
    margin: auto;
    padding: 0;
    border: 0;
    background: none;
    width: 100%;
    max-width: min(400px, calc(100vw - 28px));
    color: var(--ink);
  }

  dialog::backdrop {
    background: color-mix(in oklab, #191d22 42%, transparent);
  }

  dialog[open] {
    animation: rise 160ms ease-out backwards;
  }

  .card {
    display: grid;
    gap: 9px;
    padding: 18px 16px 16px;
    background: var(--sheet);
    border: 1.6px solid var(--ink);
    border-radius: 5px;
  }

  h2 {
    margin: 0;
    font-size: 19px;
    font-variation-settings: 'wdth' 88;
    letter-spacing: 0.02em;
    line-height: 1.2;
  }

  p {
    margin: 0 0 5px;
    font-size: 13.5px;
    line-height: 1.45;
    color: var(--ink-2);
  }

  .acts {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .acts .drop {
    color: var(--red);
  }

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
  }
</style>
