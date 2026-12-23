<!-- One piece of furniture, in plan view (src/lib/glyphs.ts). `lies`: a bed over two squares, its head up or to the left. -->
<script lang="ts">
  import { GLYPHS, LONG, PAINT, type Shape } from '../lib/glyphs';

  let { name, size = 24, title = '', line = 1.05, lies = null }: { name: string; size?: number; title?: string; line?: number; lies?: 'down' | 'across' | null } = $props();
  const shapes = $derived((lies && LONG[name]) || (GLYPHS[name] ?? GLYPHS.crate));
  const fill = (shape: Shape) => (shape.f ? PAINT[shape.f] : 'none');
</script>

<svg
  width={lies === 'across' ? size * 2 : size}
  height={lies === 'down' ? size * 2 : size}
  viewBox={lies === 'across' ? '0 0 48 24' : lies === 'down' ? '0 0 24 48' : '0 0 24 24'}
  fill="none"
  stroke="#191d22"
  stroke-width={line}
  stroke-linecap="round"
  stroke-linejoin="round"
  role={title ? 'img' : 'presentation'}
  aria-label={title || undefined}
  aria-hidden={title ? undefined : 'true'}
>
  <g transform={lies === 'across' ? 'translate(0 24) rotate(-90)' : undefined}>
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
  </g>
</svg>
