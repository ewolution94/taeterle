<!--
  Everybody who was there, one card each: the face, and what is said about them. Tap a card, then a
  square. The people and the statements used to be two lists, one pinned and one scrolling under it
  in a slot a few lines high; a case never has more than seven people or three statements on one of
  them, so together they fit under the plan on a phone and nothing scrolls inside anything.

  The last field is the case's own: how far along the plan is, and then the accusation.
-->
<script lang="ts">
  import Face from './Face.svelte';
  import Glyph from './Glyph.svelte';
  import Icon from './Icon.svelte';
  import { everybodyPlaced, game, pick, placedCount, stateOf, theCase, theScene } from '../lib/game.svelte';
  import { COLS, clueShort, clueText } from '../../shared/clues.mjs';
  import { t, type Lang } from '../lib/i18n';

  let { lang, onAccuse, onAgain }: { lang: Lang; onAccuse: () => void; onAgain: () => void } = $props();

  const scene = $derived(theScene());
  const kase = $derived(theCase());
  const first = (name: string) => name.split(' ')[0];

  const cards = $derived.by(() => {
    if (!scene || !kase) return [];
    const cast = scene.cast;
    return cast.map((person: { name: string; face: number[]; roleDe: string; roleEn: string }, who: number) => {
      const cell = game.at[who];
      const lines = kase.clues
        .filter((clue) => clue.who === who)
        .map((clue) => {
          const text = clueShort(clue, { scene, cast, lang });
          // Furniture is a symbol on the plan, so the statement shows the one it means.
          const object = clue.kind === 'beside' && clue.obj !== undefined ? scene.objects[clue.obj] : null;
          const at = object ? text.lastIndexOf(lang === 'de' ? object.de : object.en) : -1;
          return {
            icon: at >= 0 ? (object?.icon ?? null) : null,
            before: at >= 0 ? text.slice(0, at) : text,
            after: at >= 0 ? text.slice(at) : '',
            full: clueText(clue, { scene, cast, lang }),
            state: stateOf(clue),
            // Somebody else's statement about the person who's picked: worth seeing at that moment.
            about: game.picked !== null && clue.other === game.picked,
          };
        });
      return {
        who,
        person,
        lines,
        where: cell >= 0 ? `${COLS[cell % scene.n]}${Math.floor(cell / scene.n) + 1}` : '',
        victim: who === kase.victim,
        role: who === kase.victim ? t(lang, 'victim') : lang === 'de' ? person.roleDe : person.roleEn,
      };
    });
  });

  /** Where the victim was found, for their card. */
  const foundIn = $derived.by(() => {
    if (!scene || !kase) return '';
    const room = scene.rooms[scene.room[kase.solution[kase.victim]]];
    return lang === 'de' ? room.inDe : room.inEn;
  });

  /** What to do next, in the field at the end. */
  const hint = $derived.by(() => {
    if (game.said) return t(lang, game.said);
    if (game.notes) return t(lang, 'notesHint');
    if (game.picked !== null && scene) return t(lang, 'tapSquare', { name: first(scene.cast[game.picked].name) });
    return t(lang, 'pickSomeone');
  });
</script>

{#if scene && kase}
  <ul class="people" aria-label={t(lang, 'suspects')}>
    {#each cards as card (card.who)}
      <li>
        <button
          class={[
            'plain',
            'card',
            {
              picked: game.picked === card.who,
              placed: !!card.where,
              victim: card.victim,
              killer: game.closed && card.who === kase.killer,
            },
          ]}
          disabled={card.victim || game.closed}
          aria-pressed={game.picked === card.who}
          aria-label={[card.person.name, card.role, card.where, ...card.lines.map((l: { full: string }) => l.full)].filter(Boolean).join('. ')}
          onclick={() => pick(card.who)}
        >
          <span class="face"><Face face={card.person.face} size={36} victim={card.victim} /></span>
          <span class="txt">
            <span class="top">
              <b class="lettered">{first(card.person.name)}</b>
              <small>{card.role}</small>
              {#if card.where}<span class="where mono">{card.where}</span>{/if}
            </span>
            {#each card.lines as line, i (i)}
              <span class={['line', { done: line.state === 'holds', broken: line.state === 'broken' && game.assist, about: line.about }]}
                >{line.before}{#if line.icon}<span class="thing"
                    ><span class="glyph"><Glyph name={line.icon} size={14} /></span>{line.after}</span
                  >{/if}{#if line.state === 'holds'}<span class="ok"><Icon name="check" size={11} /></span>{/if}</span
              >
            {:else}
              <span class="line none">{card.victim ? t(lang, 'foundIn', { where: foundIn }) : t(lang, 'nothingSaid')}</span>
            {/each}
          </span>
        </button>
      </li>
    {/each}
    <li class="last">
      {#if game.closed}
        <button class="ruled quiet" onclick={onAgain}>{t(lang, 'again')}</button>
      {:else if everybodyPlaced() && !game.said && game.picked === null}
        <button class="ruled case" onclick={onAccuse}>{t(lang, 'accuse')}</button>
      {:else}
        <p class={['status', { warn: game.said === 'wrongPlan' || game.said === 'notEverybody' }]} aria-live="polite">
          <b class="mono">{placedCount()}/{game.at.length}</b>
          <span>{hint}</span>
        </p>
      {/if}
    </li>
  </ul>
{/if}

<style>
  .people {
    list-style: none;
    margin: 8px 0 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    /* A tall screen makes taller cards; on a short one 46 px is still a finger's width. */
    grid-auto-rows: minmax(clamp(46px, calc((100svh - 100vw - 90px) / 4), 60px), auto);
    gap: 5px;
  }

  /* Six people leave the last field a row to itself. */
  .last:nth-child(odd) {
    grid-column: 1 / -1;
  }

  li {
    display: grid;
    min-width: 0;
  }

  .card {
    display: flex;
    gap: 6px;
    align-items: center;
    width: 100%;
    min-width: 0;
    padding: 3px 4px 3px 4px;
    text-align: left;
    background: var(--sheet);
    border: 1.2px solid var(--line);
    border-radius: 4px;
  }

  .card:disabled {
    cursor: default;
  }

  .card.placed {
    background: transparent;
  }

  .card.picked {
    border-color: var(--ink);
    background: var(--lit);
    box-shadow: 0 0 0 1px var(--ink);
  }

  .card.killer {
    border-color: var(--red);
    box-shadow: 0 0 0 1px var(--red);
  }

  .face {
    flex: 0 0 auto;
    padding: 1.5px;
    line-height: 0;
    transition: scale 160ms ease-out;
  }

  .card.picked .face {
    scale: 1.1;
  }

  .txt {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 0;
  }

  .top {
    display: flex;
    align-items: baseline;
    gap: 5px;
    min-width: 0;
  }

  .top b {
    flex: 0 0 auto;
    font-size: 10.5px;
    letter-spacing: 0.04em;
    line-height: 1.35;
  }

  .top small {
    flex: 1 1 0;
    min-width: 0;
    font-size: 10px;
    line-height: 1.35;
    font-family: 'Archivo', var(--ewo-sans);
    font-variation-settings: 'wdth' 80;
    color: var(--ink-2);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .where {
    flex: 0 0 auto;
    font-size: 10px;
    color: var(--blue);
  }

  .card.victim .top small,
  .card.victim .where {
    color: var(--red);
  }

  /* The plan's own face, set narrow: most statements then take one line in half a phone's width. */
  .line {
    font-family: 'Archivo', var(--ewo-sans);
    font-variation-settings: 'wdth' 82;
    font-weight: 480;
    font-size: 13px;
    line-height: 1.2;
    text-wrap: pretty;
  }

  .line.done {
    color: var(--ink-3);
  }

  .line.none {
    color: var(--ink-3);
    font-size: 11.5px;
  }

  .line.broken {
    color: var(--red);
    text-decoration: underline wavy 1px;
    text-underline-offset: 2px;
  }

  .line.about {
    color: var(--ink);
    background: var(--lit);
    box-shadow: 0 0 0 2px var(--lit);
  }

  /* The symbol never stays behind at a line's end. */
  .thing {
    white-space: nowrap;
  }

  .glyph {
    display: inline-block;
    vertical-align: -2.5px;
    margin-right: 2px;
    color: var(--ink-2);
  }

  .ok {
    display: inline-block;
    vertical-align: -1px;
    margin-left: 3px;
    color: var(--blue);
  }

  .last :global(button.ruled) {
    min-height: 46px;
    padding: 0 8px;
  }

  .status {
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 7px;
    border: 1.2px dashed var(--line);
    border-radius: 4px;
    font-size: 11.5px;
    line-height: 1.25;
    color: var(--ink-2);
  }

  .status b {
    font-size: 13px;
    font-weight: 500;
    color: var(--ink);
  }

  .status.warn {
    color: var(--red);
    border-color: var(--red);
  }

  /* Beside the plan there's room: one column, larger. */
  @media (min-width: 860px) {
    .people {
      grid-template-columns: minmax(0, 1fr);
      grid-auto-rows: minmax(58px, auto);
      gap: 7px;
      margin-top: 0;
    }

    .last {
      grid-column: auto;
    }

    .card {
      gap: 12px;
      padding: 7px 12px 7px 9px;
    }

    .card:not(:disabled):hover {
      border-color: var(--ink-2);
    }

    .top b {
      font-size: 12px;
    }

    .top small {
      font-size: 11.5px;
    }

    .where {
      font-size: 11.5px;
    }

    .line,
    .line.none {
      font-size: 14px;
      line-height: 1.35;
    }

    .status {
      font-size: 13.5px;
      padding: 8px 12px;
    }
  }
</style>
