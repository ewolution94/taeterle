<!--
  The statements. Tapping one lights the squares it still allows (Noir's thread, quieted down to
  lit paper); the tick crosses it off once you have used it. Unused ones sort to the top so the
  one you are on and the whole list are both in view (plans/taeterle.md, what the sketch settled).
-->
<script lang="ts">
  import { game, toggleClue, toggleUsed, theCase, theScene } from '../lib/game.svelte';
  import { clueText } from '../../shared/clues.mjs';
  import { t, type Lang } from '../lib/i18n';
  import Glyph from './Glyph.svelte';

  let { lang }: { lang: Lang } = $props();

  const kase = $derived(theCase());
  const scene = $derived(theScene());

  const lines = $derived.by(() => {
    if (!kase || !scene) return [];
    return kase.clues.map((clue, i) => {
      const text = clueText(clue, { scene, cast: scene.cast, lang });
      // "beside the column": the plan draws furniture as symbols, so the statement shows the
      // symbol it means right before the word, and nobody has to guess which one the column is.
      let icon: string | null = null;
      let before = text;
      let after = '';
      if (clue.kind === 'beside' && clue.obj !== undefined) {
        const object = scene.objects[clue.obj];
        const noun = lang === 'de' ? object.de : object.en;
        const at = text.lastIndexOf(noun);
        if (at >= 0) {
          icon = object.icon;
          before = text.slice(0, at);
          after = text.slice(at);
        }
      }
      return { i, text, icon, before, after, used: game.used.includes(i) };
    });
  });

  // Open first, then the one you are on, then the ones crossed off.
  const sorted = $derived([...lines].sort((a, b) => Number(a.used) - Number(b.used) || a.i - b.i));
</script>

<section class="clues" aria-label={t(lang, 'statements')}>
  {#each sorted as line (line.i)}
    <div class={['c', { on: game.activeClue === line.i, used: line.used }]}>
      <button class="plain body" onclick={() => toggleClue(line.i)} aria-pressed={game.activeClue === line.i}>
        <span class="n mono">{String(line.i + 1).padStart(2, '0')}</span>
        <span class="text"
          >{#if line.icon}{line.before}<span class="glyph"><Glyph name={line.icon} size={15} /></span
            >{line.after}{:else}{line.text}{/if}</span
        >
      </button>
      <button
        class="plain tick"
        onclick={() => toggleUsed(line.i)}
        aria-pressed={line.used}
        aria-label={t(lang, 'tickClue', { n: line.i + 1 })}
      >
        <span aria-hidden="true">{line.used ? '✓' : ''}</span>
      </button>
    </div>
  {/each}
</section>

<style>
  .clues {
    margin-top: 4px;
  }

  .c {
    display: flex;
    align-items: stretch;
    border-bottom: 0.5px solid var(--line);
  }

  .c.on {
    background: var(--lit);
    margin: 0 -8px;
    padding: 0 8px;
  }

  .c.used {
    opacity: 0.42;
  }

  .body {
    flex: 1;
    display: flex;
    gap: 9px;
    padding: 10px 2px;
    text-align: left;
    font-size: 13.5px;
    line-height: 1.35;
    align-items: flex-start;
  }

  .n {
    flex: 0 0 18px;
    font-size: 10px;
    color: var(--ink-3);
    padding-top: 2px;
  }

  .c.on .n {
    color: var(--red);
  }

  .glyph {
    display: inline-block;
    vertical-align: -3px;
    margin-right: 2px;
    color: var(--ink-2);
  }

  .tick {
    flex: 0 0 34px;
    display: grid;
    place-items: center;
    color: var(--blue);
    font-size: 14px;
  }

  .tick::before {
    content: '';
    width: 15px;
    height: 15px;
    border: 1.2px solid var(--line);
    border-radius: 2px;
    position: absolute;
  }

  .tick span {
    position: relative;
  }
</style>
