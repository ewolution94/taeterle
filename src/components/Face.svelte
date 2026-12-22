<!-- Somebody's face: Folio's agent emblem, CDNMS's avatars, from the five numbers in shared/scenes.mjs. -->
<script lang="ts">
  let { face, size = '100%', victim = false, happy = false }: {
    face: number[];
    size?: number | string;
    victim?: boolean;
    happy?: boolean;
  } = $props();
</script>

<ewo-emblem
  class={{ victim }}
  theme="agent"
  value={face}
  size={String(size)}
  mood={victim || happy ? 'happy' : ''}
  aria-hidden="true"
></ewo-emblem>

<style>
  ewo-emblem {
    --ewo-emblem-ink: var(--ink);
    --ewo-emblem-paper: #fff;
    box-shadow: 0 0 0 1.5px var(--ink);
  }

  /* The victim: closed eyes, a photograph gone grey, and the case's red around it. */
  ewo-emblem.victim {
    --ewo-emblem-paper: #f0d9d3;
    box-shadow: 0 0 0 2px var(--red);
    filter: saturate(0.25);
  }
</style>
