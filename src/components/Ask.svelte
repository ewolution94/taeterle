<!-- A question over the case: a small card with a title, a line and its answers. The first answer has
     the focus; Esc and a tap beside the card mean "never mind". -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { lockScroll } from '../../vendor/ewo/elements/scroll-lock.js';

  let { title, body, onstay, children }: { title: string; body: string; onstay: () => void; children: Snippet } = $props();
  const uid = $props.id();
  let dialog = $state<HTMLDialogElement>();

  $effect(() => {
    if (!dialog) return;
    dialog.showModal();
    dialog.querySelector('button')?.focus();
    const unlock = lockScroll();
    return () => {
      unlock();
      if (dialog?.open) dialog.close();
    };
  });
</script>

<dialog
  bind:this={dialog}
  aria-labelledby={`${uid}-title`}
  aria-describedby={`${uid}-body`}
  oncancel={(e) => {
    e.preventDefault();
    onstay();
  }}
  onclick={(e) => e.target === dialog && onstay()}
>
  <div class="card">
    <h2 id={`${uid}-title`} class="lettered">{title}</h2>
    <p id={`${uid}-body`}>{body}</p>
    {@render children()}
  </div>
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
    mask-image: var(--shade);
    animation: dim 200ms ease-out backwards;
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

  @keyframes dim {
    from {
      opacity: 0;
    }
  }

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
  }
</style>
