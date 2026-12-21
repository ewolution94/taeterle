<!-- Who was in the building. Tap somebody, then tap a square on the plan. -->
<script lang="ts">
  import { game, pick, theCase, theScene } from '../lib/game.svelte';
  import { t, type Lang } from '../lib/i18n';

  let { lang }: { lang: Lang } = $props();

  const scene = $derived(theScene());
  const kase = $derived(theCase());

  const initials = (name: string) => {
    const parts = name.split(' ').filter(Boolean);
    return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : name.slice(0, 2)).toUpperCase();
  };
  const first = (name: string) => name.split(' ')[0];
</script>

{#if scene && kase}
  <ul class="cast" aria-label={t(lang, 'suspects')}>
    {#each scene.cast as person, who (person.name)}
      {@const placed = game.at[who] >= 0}
      {@const victim = who === kase.victim}
      <li>
        <button
          class={['p', 'plain', { picked: game.picked === who, placed, victim }]}
          disabled={victim}
          aria-pressed={game.picked === who}
          onclick={() => pick(who)}
        >
          <span class="av lettered">{initials(person.name)}</span>
          <span class="nm lettered">{first(person.name)}</span>
          <span class="role">{victim ? t(lang, 'victim') : lang === 'de' ? person.roleDe : person.roleEn}</span>
        </button>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .cast {
    list-style: none;
    margin: 12px 0 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(44px, 1fr));
    gap: 2px;
  }

  .p {
    width: 100%;
    display: grid;
    justify-items: center;
    gap: 3px;
    padding: 4px 1px 5px;
    border-radius: 4px;
    text-align: center;
  }

  .av {
    width: 30px;
    height: 30px;
    display: grid;
    place-items: center;
    border-radius: 3px;
    background: var(--ink);
    color: var(--paper);
    font-size: 11px;
    font-variation-settings: 'wdth' 86;
    letter-spacing: 0.02em;
  }

  /* Somebody still waiting for a square is drawn in outline: the plan is where the ink goes. */
  .p.placed .av {
    background: transparent;
    color: var(--ink-2);
    box-shadow: inset 0 0 0 1.3px var(--line);
  }

  .p.victim .av {
    background: var(--red);
    color: #fff;
    box-shadow: none;
  }

  .p.picked .av {
    outline: 2px solid var(--red);
    outline-offset: 2px;
  }

  .nm {
    font-size: 8.5px;
    font-variation-settings: 'wdth' 80;
    letter-spacing: 0.04em;
    color: var(--ink-2);
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .role {
    font-size: 7.5px;
    line-height: 1.15;
    color: var(--ink-3);
    max-width: 100%;
    overflow: hidden;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
  }

  .p:disabled {
    cursor: default;
  }
</style>
