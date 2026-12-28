<!--
  Everybody who was there, one card each, the victim's first: the face, and what is said about them. Tap a card, then a
  square. The people and the statements used to be two lists, one pinned and one scrolling under it
  in a slot a few lines high; a case never has more than nine people or three statements on one of
  them, so together they fit under the plan on a phone and nothing scrolls inside anything.

  The last field is the case's own: what to do next with the pencil beside it, in reach of the thumb
  that plays, and at the end the accusation.
-->
<script lang="ts">
  import Face from './Face.svelte';
  import Glyph from './Glyph.svelte';
  import Icon from './Icon.svelte';
  import { everybodyPlaced, game, pick, placedCount, statements, stateOf, theCase, theScene } from '../lib/game.svelte';
  import { COLS, SEATS, clueShort, clueText, isRule, ruleText } from '../../shared/clues.mjs';
  import { inOrder } from '../../shared/play.mjs';
  import { t, type Lang } from '../lib/i18n';

  let { lang, onAccuse, onPencil, onName, onAgain }: { lang: Lang; onAccuse: () => void; onPencil: () => void; onName: (who: number) => void; onAgain: () => void } = $props();

  const scene = $derived(theScene());
  const kase = $derived(theCase());
  const first = (name: string) => name.split(' ')[0];

  const cards = $derived.by(() => {
    if (!scene || !kase) return [];
    const cast = scene.cast;
    const said = statements();
    return inOrder(cast.length, kase.victim).map((who: number) => {
      const person: { name: string; face: number[]; roleDe: string; roleEn: string } = cast[who];
      const cell = game.at[who];
      const lines = said
        .filter((clue) => clue.who === who)
        .map((clue) => {
          const text = clueShort(clue, { scene, cast, lang });
          // Furniture is a symbol on the plan, so the statement shows the one it means.
          const object = clue.seat ? SEATS[clue.seat as keyof typeof SEATS] : clue.kind === 'beside' && clue.obj !== undefined ? scene.objects[clue.obj] : null;
          const at = object ? text.lastIndexOf(lang === 'de' ? object.de : object.en) : -1;
          return {
            icon: at >= 0 ? (object?.icon ?? null) : null,
            before: at >= 0 ? text.slice(0, at) : text,
            // Its first word stays with the symbol; the rest may wrap ("companion ladder").
            noun: at >= 0 ? text.slice(at).split(' ')[0] : '',
            after: at >= 0 ? text.slice(at).replace(/^\S+/, '') : '',
            full: clueText(clue, { scene, cast, lang }),
            // Without help the cards say nothing until somebody asks for a check.
            state: game.help === 'none' && !(game.checked && stateOf(clue) === 'broken') ? 'open' : stateOf(clue),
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

  /** What's said about everybody: it stands above the cards, and is ticked or turns red like a statement. */
  const rules = $derived(
    statements()
      .filter((clue) => isRule(clue))
      .map((rule) => {
        const state = stateOf(rule);
        return {
          text: ruleText(rule, lang) as string,
          icon: rule.seat ? SEATS[rule.seat as keyof typeof SEATS].icon : null,
          done: state === 'holds' && game.help !== 'none',
          broken: state === 'broken' && (game.help === 'full' || game.checked),
        };
      }),
  );

  /** Where the victim was found, for their card. */
  const foundIn = $derived.by(() => {
    if (!scene || !kase) return '';
    const room = scene.rooms[scene.room[kase.solution[kase.victim]]];
    return lang === 'de' ? room.inDe : room.inEn;
  });

  /** What to do next, in the field at the end. */
  const hint = $derived.by(() => {
    if (game.picked !== null && scene) return t(lang, game.notes ? 'pencilFor' : 'tapSquare', { name: first(scene.cast[game.picked].name) });
    return t(lang, game.notes ? 'pencilHint' : 'pickSomeone');
  });
</script>

{#if scene && kase}
  <ul class={['people', { ruled: rules.length }]} aria-label={t(lang, 'suspects')}>
    {#each rules as rule (rule.text)}
      <li class={['rule', { done: rule.done, broken: rule.broken }]}>
        <b class="lettered">{t(lang, 'forAll')}</b>
        <span>{rule.text}</span>
        {#if rule.icon}<span class="glyph"><Glyph name={rule.icon} line={1.5} /></span>{/if}
        {#if rule.done}<span class="ok"><Icon name="check" size={13} /></span>{/if}
      </li>
    {/each}
    {#each cards as card (card.who)}
      <li>
        <button
          class={[
            'plain',
            'card',
            {
              picked: game.picked === card.who,
              noting: game.notes,
              placed: !!card.where && !game.naming,
              suspect: game.naming && !card.victim,
              victim: card.victim,
              killer: game.closed && card.who === kase.killer,
            },
          ]}
          disabled={(card.victim && (!game.hidden || game.naming)) || game.closed}
          aria-pressed={game.picked === card.who}
          aria-label={[card.person.name, card.role, card.where, ...card.lines.map((l: { full: string }) => l.full)].filter(Boolean).join('. ')}
          onclick={() => (game.naming ? onName(card.who) : pick(card.who))}
        >
          <span class="face"><Face face={card.person.face} victim={card.victim} /></span>
          <span class="txt">
            <span class="top">
              <b class="lettered">{first(card.person.name)}</b>
              <small>{card.role}</small>
              {#if card.where}<span class="where mono">{card.where}</span>{/if}
            </span>
            {#each card.lines as line, i (i)}
              <span class={['line', { done: line.state === 'holds', broken: line.state === 'broken' && (game.help === 'full' || game.checked), about: line.about }]}
                >{line.before}{#if line.icon}<span class="thing"
                    ><span class="glyph"><Glyph name={line.icon} line={1.5} /></span>{line.noun}</span
                  >{line.after}{/if}{#if line.state === 'holds'}<span class="ok"><Icon name="check" size={11} /></span>{/if}</span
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
      {:else if game.naming}
        <p class="status naming" aria-live="polite">
          <span>{t(lang, 'nameWho', { name: first(scene.cast[kase.victim].name) })}</span>
          <button class="plain" onclick={() => (game.naming = false)} aria-label={t(lang, 'nameStop')} title={t(lang, 'nameStop')}><Icon name="close" size={18} /></button>
        </p>
      {:else if everybodyPlaced() && !game.notes && game.picked === null}
        <button class="ruled case" onclick={onAccuse}>{t(lang, 'accuse')}</button>
      {:else}
        <div class={['bench', { drawing: game.notes }]}>
          <p aria-live="polite">
            {#if !game.notes}<b class="mono">{placedCount()}/{game.at.length}</b>{/if}
            <span>{hint}</span>
          </p>
          <button class="plain" onclick={onPencil} aria-pressed={game.notes}>
            <Icon name="pencil" size={24} />
            <span class="lettered">{t(lang, 'notes')}</span>
          </button>
        </div>
      {/if}
    </li>
  </ul>
{/if}

<style>
  /* Everything here is a share of `--row`, the height CaseView gives a card on this screen. */
  .people {
    --text: clamp(13px, min(var(--row) * 0.19, 3.35vw), 20px);
    --mug: clamp(36px, min(var(--row) * 0.68, 9.8vw), 82px);
    list-style: none;
    width: 100%;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    /* The rows share the height there is; one with more to say takes its share from the others. */
    grid-auto-rows: minmax(var(--low), auto);
    align-content: stretch;
    flex: 1 0 auto;
    max-height: calc(var(--rows) * (112px + var(--gap)));
    gap: var(--gap);
  }

  /* Six people leave the last field a row to itself. */
  .people:not(.ruled) .last:nth-child(odd),
  .ruled .last:nth-child(even) {
    grid-column: 1 / -1;
  }

  /* What holds for everybody, over all the cards: one line, as tall as it needs. */
  .people.ruled {
    grid-template-rows: auto;
  }

  .rule {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    gap: calc(var(--text) * 0.55);
    min-height: 28px;
    padding: 3px calc(var(--text) * 0.6) 3px 0;
    border: 1.3px solid var(--ink);
    border-radius: 5px;
    background: var(--sheet);
    overflow: hidden;
    font-family: 'Archivo', var(--ewo-sans);
    font-variation-settings: 'wdth' 82;
    font-weight: 500;
    font-size: var(--text);
    line-height: 1.2;
  }

  .rule b {
    align-self: stretch;
    display: grid;
    place-items: center;
    margin: -3px 0;
    padding: 0 calc(var(--text) * 0.6);
    background: var(--ink);
    color: var(--sheet);
    font-size: calc(var(--text) * 0.8);
    letter-spacing: 0.04em;
  }

  .rule.done {
    color: var(--ink-2);
  }

  .rule.broken {
    border-color: var(--red);
    color: var(--red);
  }

  .rule.broken b {
    background: var(--red);
  }

  .rule .glyph {
    flex: none;
    margin: 0;
  }

  .rule .ok {
    position: static;
    margin-left: auto;
  }

  li {
    display: grid;
    min-width: 0;
  }

  /* What this field says changes with every tap, so its row never asks it for its height. */
  .last > * {
    contain: size;
  }

  .card {
    display: flex;
    gap: calc(var(--text) * 0.5 + 6px);
    align-items: center;
    width: 100%;
    min-width: 0;
    padding: 2px calc(var(--text) * 0.35) 2px calc(var(--text) * 0.4);
    text-align: left;
    background: var(--sheet);
    border: 1.3px solid var(--ink);
    border-radius: 5px;
    box-shadow: 0 2px 5px -2px rgb(25 29 34 / 0.35);
  }

  .card:disabled {
    cursor: default;
  }

  /* On the plan already: the card lies flat, a shade darker than the ones still to do. */
  .card.placed {
    background: #ebe7dc;
    border-color: rgb(25 29 34 / 0.38);
    box-shadow: none;
  }

  .card.picked {
    border-color: var(--ink);
    background: #ffe48f;
    box-shadow: 0 0 0 1.5px var(--ink);
  }

  /* With the pencil out, whoever is picked is being noted, not placed. */
  .card.picked.noting {
    background: #cfe0eb;
    border-color: var(--blue);
    box-shadow: 0 0 0 1.5px var(--blue);
  }

  .card.killer {
    border-color: var(--red);
    background: var(--sheet);
    box-shadow: 0 0 0 1.5px var(--red);
  }

  .card.suspect {
    border-color: var(--red);
  }

  .status.naming {
    justify-content: space-between;
    border-color: var(--red);
    color: var(--red);
    font-weight: 600;
  }

  .status.naming button {
    flex: none;
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
  }

  .face {
    flex: 0 0 auto;
    width: var(--mug);
    height: var(--mug);
    line-height: 0;
    transition: scale 160ms ease-out;
  }

  .card.picked .face {
    scale: 1.08;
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
    font-size: calc(var(--text) * 0.83);
    letter-spacing: 0.03em;
    line-height: 1.35;
  }

  .top small {
    flex: 1 1 0;
    min-width: 0;
    font-size: calc(var(--text) * 0.8);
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
    /* It comes and goes; the line it stands in is the name's. */
    line-height: 0;
    font-size: calc(var(--text) * 0.8);
    color: var(--blue);
  }

  .card.victim .top small,
  .card.victim .where {
    color: var(--red);
  }

  /* The victim stands out before anybody has read a word: the tape that marks their square on the plan
     runs round their card too, and their name is on the plan's red label. */
  .card.victim {
    padding: 0 calc(var(--text) * 0.35 - 2px) 0 calc(var(--text) * 0.4 - 2px);
    border: 3.5px solid transparent;
    background:
      linear-gradient(#f8e4dd, #f8e4dd) padding-box,
      repeating-linear-gradient(45deg, var(--red) 0 7px, #fff 7px 14px) border-box;
  }

  .card.victim.picked {
    background:
      linear-gradient(#ffe48f, #ffe48f) padding-box,
      repeating-linear-gradient(45deg, var(--red) 0 7px, #fff 7px 14px) border-box;
  }

  .card.victim.picked.noting {
    background:
      linear-gradient(#cfe0eb, #cfe0eb) padding-box,
      repeating-linear-gradient(45deg, var(--red) 0 7px, #fff 7px 14px) border-box;
  }

  .card.victim .top b {
    padding: 0 0.35em;
    border-radius: 2px;
    background: var(--red);
    color: #fff;
  }

  /* The plan's own face, set narrow: most statements then take one line in half a phone's width. */
  .line {
    position: relative;
    font-family: 'Archivo', var(--ewo-sans);
    font-variation-settings: 'wdth' 82;
    font-weight: 500;
    font-size: var(--text);
    line-height: 1.22;
    text-wrap: pretty;
  }

  /* A wrapped statement shouldn't read on into the next one. */
  .line + .line {
    margin-top: 1.5px;
  }

  .line.done {
    color: var(--ink-2);
  }

  .line.none {
    color: var(--ink-2);
    font-weight: 420;
    font-size: calc(var(--text) * 0.9);
  }

  .line.broken {
    color: var(--red);
    text-decoration: underline wavy 1px;
    text-underline-offset: 2px;
  }

  .line.about {
    color: var(--ink);
    background: #ffe48f;
    box-shadow: 0 0 0 2px #ffe48f;
  }

  /* The symbol never stays behind at a line's end. */
  .thing {
    white-space: nowrap;
  }

  .glyph {
    display: inline-block;
    width: 1.2em;
    height: 1.2em;
    vertical-align: -0.28em;
    margin: -0.1em 0.15em -0.1em 0;
  }

  .glyph :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  /* In the margin, between the face and the line: a tick that came into the text would wrap it, the
     card would grow and the plan would shrink for it. Nothing on this screen moves while it's played. */
  .ok {
    position: absolute;
    right: calc(100% + 1px);
    top: calc(0.61em - 5.5px);
    line-height: 0;
    color: var(--blue);
  }

  .last :global(button.ruled) {
    min-height: 46px;
    padding: 0 8px;
    font-size: clamp(12px, var(--text) * 0.95, 17px);
  }

  .last :global(button.ruled.quiet) {
    background: var(--sheet);
    border-color: var(--ink);
  }

  .last :global(button.ruled.case) {
    animation: ready 420ms cubic-bezier(0.2, 1.5, 0.5, 1) backwards;
  }

  @keyframes ready {
    from {
      transform: scale(0.9);
    }
  }

  .status {
    margin: 0;
    display: flex;
    align-items: center;
    gap: calc(var(--text) * 0.7);
    padding: 4px calc(var(--text) * 0.7);
    border: 1.3px dashed rgb(25 29 34 / 0.45);
    border-radius: 5px;
    background: #f7f4ec;
    font-size: calc(var(--text) * 0.92);
    line-height: 1.25;
    color: var(--ink-2);
  }

  /* What to do next, and the pencil: one field, which turns blue as a whole while the pencil is out. */
  .bench {
    display: flex;
    align-items: stretch;
    border: 1.3px solid var(--blue);
    border-radius: 5px;
    background: #f7f4ec;
    container-type: size;
    overflow: hidden;
  }

  .bench p {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: calc(var(--text) * 0.7);
    margin: 0;
    padding: 0 calc(var(--text) * 0.55);
    font-size: calc(var(--text) * 0.92);
    line-height: 1.22;
    color: var(--ink-2);
  }

  .bench b {
    font-size: calc(var(--text) * 1.15);
    font-weight: 500;
    color: var(--ink);
  }

  .bench button {
    flex: none;
    width: clamp(62px, var(--row) * 1.15, 108px);
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 2px;
    background: color-mix(in srgb, var(--blue) 14%, var(--sheet));
    border-left: 1.3px solid var(--blue);
    color: var(--blue);
    font-size: clamp(10px, var(--text) * 0.78, 13px);
    line-height: 1.1;
  }

  .bench button:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: -5px;
  }

  .bench.drawing,
  .bench.drawing button {
    background: var(--blue);
    color: #fff;
  }

  .bench.drawing p {
    color: #fff;
    font-weight: 600;
  }

  /* Pressed in, for as long as it's out. */
  .bench.drawing button {
    border-left-color: rgb(255 255 255 / 0.4);
    background: #1f4159;
  }

  .bench button:global([data-pressed]) {
    background: #a9c6d8;
  }

  .bench.drawing button:global([data-pressed]) {
    background: #18354a;
  }

  /* Half a phone wide: the cards show who is placed. */
  @container (max-width: 240px) {
    .bench b {
      display: none;
    }
  }

  @media (hover: hover) {
    .card:not(:disabled, .picked):hover {
      background: var(--lit);
    }

    .bench:not(.drawing) button:hover {
      background: #c3d8e5;
    }
  }

  /* Beside the plan: as tall as the plan, and one column where there's the height for it. */
  @media (min-width: 640px) and (min-aspect-ratio: 1/1) {
    .people {
      min-height: min(var(--plan), calc(var(--rows) * (124px + var(--gap))));
      max-height: none;
    }
  }

  /* A phone on its side: half of what little there is, so a long German word may break. */
  @media (min-width: 640px) and (min-aspect-ratio: 1/1) and (max-height: 560px) {
    .thing {
      white-space: normal;
      overflow-wrap: anywhere;
    }
  }

  @media (min-width: 640px) and (min-aspect-ratio: 1/1) and (min-height: 560.02px) {
    .people {
      grid-template-columns: minmax(0, 1fr);
    }

    .last {
      grid-column: auto;
    }
  }
</style>
