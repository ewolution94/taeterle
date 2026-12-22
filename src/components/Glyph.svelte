<!-- One piece of furniture, in plan view (src/lib/glyphs.ts). -->
<script lang="ts">
  import { GLYPHS, PAINT, type Shape } from '../lib/glyphs';

  let { name, size = 24, title = '', line = 1.05 }: { name: string; size?: number; title?: string; line?: number } = $props();
  const shapes = $derived(GLYPHS[name] ?? GLYPHS.crate);
  const fill = (shape: Shape) => (shape.f ? PAINT[shape.f] : 'none');
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="#191d22"
  stroke-width={line}
  stroke-linecap="round"
  stroke-linejoin="round"
  role={title ? 'img' : 'presentation'}
  aria-label={title || undefined}
  aria-hidden={title ? undefined : 'true'}
>
  {#each shapes as shape, i (i)}
    {#if 'r' in shape}
      <rect x={shape.r[0]} y={shape.r[1]} width={shape.r[2]} height={shape.r[3]} rx={shape.rx ?? 0} fill={fill(shape)} />
    {:else if 'c' in shape}
      <circle cx={shape.c[0]} cy={shape.c[1]} r={shape.c[2]} fill={fill(shape)} />
    {:else if 'l' in shape}
      <line x1={shape.l[0]} y1={shape.l[1]} x2={shape.l[2]} y2={shape.l[3]} />
    {:else}
      <path d={shape.p} fill={fill(shape)} />
    {/if}
  {/each}
</svg>
