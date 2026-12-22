<!-- The case screen's few tools, drawn with the plan's pen. -->
<script lang="ts">
  const PATHS = {
    back: 'M14.5 5.5 8 12l6.5 6.5',
    undo: 'M9 5 4.5 9.5 9 14M5 9.5h9a5 5 0 0 1 0 10h-3',
    restart: 'M4.6 12a7.4 7.4 0 1 0 2.4-5.5L4.6 8.8M4.6 4.4v4.4H9',
    pencil: 'M4.5 19.5l1-4.2L16 4.8a1.6 1.6 0 0 1 2.3 0l.9.9a1.6 1.6 0 0 1 0 2.3L8.7 18.5zM14 6.8l3.2 3.2',
    save: 'M6.5 4.5h11v15.2L12 15.6l-5.5 4.1z',
    more: 'M5.5 12h.01M12 12h.01M18.5 12h.01',
    help: 'M8.8 9a3.3 3.3 0 1 1 5 2.8c-1.2.7-1.8 1.4-1.8 2.7M12 18.4h.01',
    check: 'M5 12.5l4.5 4.5L19 7.5',
  };
  let { name, size = 21 }: { name: keyof typeof PATHS; size?: number } = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width={name === 'more' ? 2.8 : 1.7}
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d={PATHS[name]} />
</svg>
