<!-- A question over the case: a title, a line and its answers, in the same sheet as everything else that
     opens over the page. The ✕, Esc and a tap beside it mean "never mind". -->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { open, title, body, onstay, children }: { open: boolean; title: string; body: string; onstay: () => void; children: Snippet } = $props();
</script>

<ewo-sheet {open} label={title} oncancel={onstay}>
  <span slot="heading">{title}</span>
  <div class="body">
    <p>{body}</p>
    {@render children()}
  </div>
</ewo-sheet>

<style>
  .body {
    display: grid;
    gap: 9px;
    padding: 0 0 8px;
  }

  p {
    margin: 0 0 7px;
    font-size: 14px;
    line-height: 1.45;
    color: var(--ink-2);
  }
</style>
