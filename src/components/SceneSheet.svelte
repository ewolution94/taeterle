<!-- One building opened: its plan, who was there, and its thirty cases, with the next one on a button. -->
<script lang="ts">
  import { tick } from 'svelte';
  import Face from './Face.svelte';
  import { GLYPHS } from '../lib/glyphs';
  import { FLOORS } from '../lib/floors';
  import Floor from './Floor.svelte';
  import Glyph from './Glyph.svelte';
  import Icon from './Icon.svelte';
  import { game, inProgress, isSolved, openCases, unlocked, type Case } from '../lib/game.svelte';
  import { enter, returned } from '../lib/leave.svelte';
  import { SEATS } from '../../shared/clues.mjs';
  import { ORDER } from '../../shared/shelf.mjs';
  import { isLarge, sceneById, sceneName, sceneOf, withCast } from '../../shared/scenes.mjs';
  import { difficultyName, t, type Lang } from '../lib/i18n';

  let { open = $bindable(false), id, lang }: { open?: boolean; id: string | null; lang: Lang } = $props();

  const SIZE = 126;
  const scene = $derived(id ? sceneById(id) : null);
  /** Everybody, or on the island whoever is always there. */
  const people = $derived(scene ? (scene.season ? withCast(scene, scene.regulars).cast : scene.cast) : []);
  const list = $derived((game.shelf?.cases ?? []).filter((k) => k.scene === id));
  const groups = $derived(ORDER.map((d: string) => ({ d, cases: list.filter((k) => k.difficulty === d) })));
  const done = $derived(list.filter((k) => isSolved(k.id)).length);

  const nameOf = (kase: Case) =>
    `${difficultyName(lang, kase.difficulty)} ${list.filter((k) => k.difficulty === kase.difficulty).indexOf(kase) + 1}`;

  /** Solved, and on show: who did it, on the floor of the room it happened in. */
  const caught = (kase: Case) => {
    const here = sceneOf(kase);
    const room = here.rooms[here.room[kase.solution[kase.victim]]];
    return { face: here.cast[kase.killer].face, floor: (FLOORS[room.floor] ?? FLOORS.wood).base };
  };

  type State = 'open' | 'done' | 'new' | 'locked';
  const stateOf = (kase: Case): State =>
    inProgress(kase.id) ? 'open' : isSolved(kase.id) ? 'done' : unlocked(kase) ? 'new' : 'locked';
  const spoken = (kase: Case) =>
    `${nameOf(kase)}${{ open: `, ${t(lang, 'carryOnShort')}`, done: `, ${t(lang, 'solved')}`, new: '', locked: `, ${t(lang, 'locked')}` }[stateOf(kase)]}`;

  /** The one to play next here: one left open (the latest), else the easiest unsolved. */
  const next = $derived.by(() => {
    const left = openCases().find((o) => o.kase.scene === id);
    if (left) return { kase: left.kase, text: t(lang, 'carryOn', { name: nameOf(left.kase) }) };
    const fresh = groups.flatMap((g) => g.cases).find((k) => !isSolved(k.id));
    return fresh ? { kase: fresh, text: t(lang, 'nextUp', { name: nameOf(fresh) }) } : null;
  });

  function play(kase: Case) {
    open = false;
    enter(kase.id, kase.scene);
  }

  // Back from a case with the iPhone's swipe: this sheet is what iOS shows meanwhile (src/lib/leave.svelte.ts),
  // so it's simply there, without coming in a second time.
  let sheet = $state<HTMLElement>();
  $effect(() => {
    if (!open || !returned.at) return;
    returned.at = null;
    void tick().then(() => {
      const dialog = sheet?.shadowRoot?.querySelector('dialog');
      for (const animation of dialog?.getAnimations({ subtree: true }) ?? []) animation.finish();
    });
  });
</script>

<ewo-sheet bind:this={sheet} {open} label={scene ? sceneName(scene, lang) : ''} oncancel={() => (open = false)} onclose={() => (open = false)}>
  <span slot="heading">{scene ? sceneName(scene, lang) : ''}</span>
  {#if scene}
    {@const u = SIZE / scene.n}
    <div class="body">
      <div class="top">
        <div class="plan" style:width={`${SIZE}px`} style:height={`${SIZE}px`}>
          <Floor {scene} />
          {#each [...scene.seats.map((s: { kind: keyof typeof SEATS }) => ({ ...s, icon: SEATS[s.kind].icon })), ...scene.objects] as object (object.cell)}
            <span style:left={`${(object.cell % scene.n) * u}px`} style:top={`${Math.floor(object.cell / scene.n) * u}px`} style:width={`${object.lies === 'across' ? 2 * u : u}px`} style:height={`${object.lies === 'down' ? 2 * u : u}px`}>
              {#if GLYPHS[object.icon]}<Glyph name={object.icon} lies={object.lies} size={Math.min(15, u * 0.86)} line={1.3} />{/if}
            </span>
          {/each}
        </div>
        <div class="about">
          <p>{lang === 'de' ? scene.whenDe : scene.whenEn}</p>
          {#if isLarge(scene)}<p class="large">{t(lang, 'largeWhat')}</p>{/if}
          <div class={['cast', { nine: scene.cast.length > 8 }]}>{#each people as person (person.name)}<Face face={person.face} size={isLarge(scene) ? 31 : 38} />{/each}</div>
          {#if scene.season}<p>{t(lang, 'guests')}</p>{/if}
          <p class="count">{done === list.length ? t(lang, 'allSolved') : t(lang, 'solvedOf', { n: done, total: list.length })}</p>
        </div>
      </div>

      {#each groups as { d, cases } (d)}
        <div class="group">
          <h3>{difficultyName(lang, d)}</h3>
          <div class="cases">
            {#each cases as kase, i (kase.id)}
              {@const state = stateOf(kase)}
              {@const who = state === 'done' ? caught(kase) : null}
              <button class={['plain', 'case', 'mono', state]} style:--floor={who?.floor} aria-label={spoken(kase)} disabled={state === 'locked'} onclick={() => play(kase)}>
                {#if who}<span class="mug"><Face face={who.face} /></span>{/if}
                {#if state === 'locked'}<Icon name="lock" size={13} />{:else}<span>{i + 1}</span>{/if}
              </button>
            {/each}
          </div>
        </div>
      {/each}

      {#if list.some((k) => stateOf(k) === 'locked')}<p class="order">{t(lang, 'oneByOne')}</p>{/if}

      {#if next}
        <button class="ruled primary go" onclick={() => play(next.kase)}>
          <span>{next.text}</span><span aria-hidden="true">→</span>
        </button>
      {/if}
    </div>
  {/if}
</ewo-sheet>

<style>
  .body {
    display: grid;
    gap: 13px;
    padding: 2px 0 6px;
  }

  .top {
    display: flex;
    gap: 16px;
    align-items: center;
  }

  .plan {
    position: relative;
    flex: none;
    margin: 2px;
  }

  .plan span {
    position: absolute;
    display: grid;
    place-items: center;
  }

  .about {
    flex: 1;
    min-width: 0;
  }

  .about p {
    margin: 0;
    font-size: 13px;
    line-height: 1.35;
    color: var(--ink-2);
  }

  .about .large {
    margin-top: 3px;
    font-weight: 600;
    color: var(--ink);
  }

  .cast {
    display: grid;
    grid-template-columns: repeat(4, 38px);
    gap: 8px;
    margin: 8px 0;
  }

  .cast.nine {
    grid-template-columns: repeat(5, 31px);
    gap: 7px 5px;
  }

  .group h3 {
    margin: 0 0 5px;
    font-size: 13px;
    font-weight: 550;
  }

  .cases {
    display: grid;
    grid-template-columns: repeat(10, 1fr);
    gap: 4px;
  }

  .case {
    height: 42px;
    border: 1.2px solid var(--line);
    border-radius: 3px;
    font-size: 12.5px;
    color: var(--ink-2);
  }

  /* The next one of each difficulty stands out from those that wait for it. */
  .case.new {
    border-color: var(--ink);
    background: var(--sheet);
    color: var(--ink);
    font-weight: 600;
  }

  .case.locked {
    display: grid;
    place-items: center;
    border-color: transparent;
    background: rgb(25 29 34 / 0.045);
    color: var(--ink-3);
    cursor: default;
  }

  .order {
    margin: -3px 0 0;
    font-size: 13px;
    color: var(--ink-2);
  }

  /* A solved case shows who did it: the rows fill up with the people who were caught. */
  .case.done {
    display: grid;
    justify-items: center;
    align-content: center;
    gap: 2px;
    background: var(--floor);
    border-color: var(--ink);
    color: var(--ink);
    font-size: 10px;
    line-height: 1;
  }

  .mug {
    width: 24px;
    height: 24px;
    transition: scale 160ms cubic-bezier(0.2, 1.5, 0.5, 1);
  }

  @media (hover: hover) {
    .case:not(.locked):hover {
      border-color: var(--ink);
      box-shadow: 0 0 0 1px var(--ink);
    }

    .case.new:hover {
      background: var(--lit);
      color: var(--ink);
    }

    .case:hover .mug {
      scale: 1.14;
    }
  }

  .case.open {
    border-color: var(--blue);
    background: color-mix(in srgb, var(--blue) 12%, transparent);
    color: var(--blue);
    font-weight: 600;
  }

  .go {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 50px;
    margin-top: 3px;
    font-size: 13px;
  }
</style>
