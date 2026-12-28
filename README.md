# Täterle

Murder-mystery sudoku for the phone. Seven people were in the building (nine in the large ones); each stood in exactly one
row and one column of the floor plan, nobody on the furniture. Their statements are all true and,
taken together, allow exactly one arrangement. Work it out, and the answer falls out of it: whoever
was left alone with the victim in one room did it.

German by default, English beside it. Light only — a floor plan is paper.

Live at **https://taeterle.ewolution.cloud/**.

## How it works

### The puzzle

A case is a scene plus a solution plus the fewest statements that still pin the solution down.

- **`shared/scenes.mjs`** — ten floor plans, written by hand: a letter per square for the rooms,
  the furniture with the square it stands on, and the people who were there. Rooms and objects
  carry their own prepositional phrase ("in der Küche", "neben dem Herd"), because German articles
  can't be assembled from a bare noun.
- **`shared/floorplan.mjs`** — a scene's plan as paths: rooms, walls, windows, the lines between
  squares. `src/components/Floor.svelte` lays each room's floor (`floor` in `shared/scenes.mjs`, never
  the same next door), `Ground.svelte` what the building stands on (`ground`). `CaseView.svelte` works
  out the layout from the screen: stacked upright, side by side on anything wide, always one screen.
- **`shared/town.mjs`** — the site plan the home page is: where each scene's building stands, on a
  tall sheet for a phone and a wide one for a laptop, with roads, trees and the bay. Numbers and
  paths only; `src/components/Town.svelte` draws them, and what moves is its own layer of transforms.
- **`shared/island.mjs`**, **`shared/isle.mjs`** — season 2, the holiday island Santa Limonia: its places are
  scenes too, with a crowd of thirty that every case is dealt from anew (`cast` in the case, read with
  `sceneOf`), squares nobody can stand on (`closed`: the sea, a rock; `scene.areas` has them, `scene.rooms`
  doesn't) and, on about half the cases, a rule about everybody (`rules`, `RULES` in `shared/clues.mjs`).
  Such a rule may not do the work by itself (`rulesTooMuch` in `shared/generate.mjs`): "every chair is
  taken" says where people are, which the count of steps doesn't see. A place has ten cases of each
  difficulty; a rule that can't be had there makes way for another (`tools/new-case.mjs`).
  `isle.mjs` is its map, drawn by `Island.svelte`; the first landing brings a postcard with what's new
  (`Welcome.svelte`, once per device: `taeterle:welcome`).
- **`shared/clues.mjs`** — a statement is data (`{ kind, who, … }`), never a sentence. Both
  languages come out of the same object, so neither can fall behind the other. Ten kinds: the room,
  not the room, the column, the row, beside an object, how many share the room, same room as,
  not the same room as, rows apart, columns apart.
- **`shared/solve.mjs`** — two solvers. `countSolutions` backtracks, and is how a case is proved to
  have exactly one answer. `deduce` is the way a person solves it: narrow everyone's possible
  squares from the statements and the one-per-row-and-column rule, over and over, never guessing.
  What `deduce` needs is what the difficulty is measured from, because "hard" means hard for a
  person, not for a CPU.
- **`shared/generate.mjs`** — pick a legal placement, keep it only if exactly one person is alone
  with the victim, write down every true statement, then throw statements away for as long as the
  case still has one answer. `harden` then swaps a statement that can be read on its own ("Thea is
  in column C") for ones that can't ("Thea is two rows above Ivo") — same puzzle, more chaining,
  which is what a hard case is.
- **`shared/shelf.mjs`** — which cases are open (in every building, each difficulty one after the other:
  `isUnlocked`) and which one comes next (`nextAfter`).

Most buildings are 7×7 or 6×6. The grand hotel and the station are large, 9×9 with nine people
(`isLarge`): marked on the map, and on a small phone the
plan shows faces without names and the page may scroll a little, so a square stays big enough to hit.

A case also has to keep its secret: the victim is on the plan from the start, so `givesAway` turns down
any where the killer can be named before anybody is placed: at least two people have to be possible.

Somebody who switches on "Place the victim yourself" (`taeterle:victim`, off by default) gets the same case
with the victim's square left open. The victim then says one thing, that they were alone with the killer, and
others say up to three things more (`more` in a case, `moreFor`); `asHidden` puts the set together. A plan
keeps the way it was begun (`hidden`).

People can be on some things: a building's `seats` (chair, armchair, camp bed, rug, towel, coil of rope;
`SEATS` in `shared/clues.mjs`). They block nothing and give two kinds of statement, `on` ("on a chair") and
`only` ("the only person on a chair"). Furniture made to sit or lie on (`seat` on an object: the bunk, the benches, the
sofa, the lounger) is both: somebody can be on it or beside it. `scene.sits` has all of them, and `isBlocked`
is the one place that says where nobody can be.

The victim's card always comes first (`inOrder` in `shared/play.mjs`); the others keep the building's order.

A bed is one piece on two squares (`cells`, and `lies` for the way it lies): beside it means beside either
square, and a drawing of its own (`LONG` in `src/lib/glyphs.ts`) runs over both. When a building changes under
its cases, `npm run cases` rewords the broken ones round their old answers (`mend`) and only replaces those
where no wording will do or somebody would now stand on the furniture.

The cases are generated once (`npm run cases`) and shipped as `public/cases.json`, so a phone never
runs the generator. Running it again only mends: a sound case stays, one that fails `checkCase` is
replaced under its id with a new `rev`, and the app drops plans left open on the case before it. `tools/verify-cases.mjs` re-solves every one of them, and CI fails if any has no
answer or more than one — a case a person cannot solve is the one bug this app can't live with.
The island's are in `public/island.json`, made the same way, several at a time (`tools/new-case.mjs`).

Two things `checkCase` also holds every case to, both from a player: no statement comes from the victim or leans on
them (they're on the plan already; only `more`, for placing the victim yourself, may), and no two people in a
case share an initial.

### The seasons

The ferry in the bay sails to the island (`sail` in `Home.svelte`, `Quay.svelte`, `Ferry.svelte`). Dashboard
says whether it does: `island` opens it for everybody, `islandCode` for whoever types that code into the
settings, and with neither the ferry isn't drawn at all. The server checks the code (`server/seasons.mjs`)
and tells the page only which of the three it is; the code is never in the page or in this repo. A
device keeps the code it got in with (`taeterle:code`) and asks again at every start: a new code in Dashboard
shuts it out until the new one is typed, and its solved cases stay in the save (`outdated` in `seasons.svelte.ts`).

### The app

Svelte 5 and Vite, with Folio's shared tokens and elements (`vendor/ewo`). No accounts, no server
state: which cases are solved, every open plan (written on each move) and the save point of each case
live in `localStorage` (`src/lib/saved.ts` reads them, leaving out what's damaged; a change goes on top of what
the device holds, so two tabs don't undo each other). So leaving a case asks nothing (`src/lib/leave.svelte.ts`); only the reset does, which
also leads back to the save point (`ResetDialog.svelte`, `Ask.svelte`). The settings are one sheet, from the map and from a case (`Settings.svelte`), with
"Check the plan" in it while a case is open. What the app fetches at run time is on the service
worker's `DATA` list, or it's missing offline.
Nothing on the case screen may change size while it's played: a tick stands in the margin, the last
field never asks its row for height, and the plan is sized from the screen (`--screen` in
`CaseView.svelte`) and the cards' own words alone.
Notes are names on a square (`who` in a plan) or a ✕ for nobody: a tap on an empty square with nobody
picked asks (`NoteMenu.svelte`), and the pencil marks many squares, for the person picked or with a ✕.
The pencil is in the last field of the cards, in reach of the thumb. While it's out the plan's rim, that field
and the picked card are blue, and a finger draws a line along a row or a column (`strokeCells`, `drawOver` in
`shared/play.mjs`); a stroke that starts on a mark rubs out, and one stroke is one step for Undo.
The help has three levels (`helpFor` in `src/lib/defaults.ts`): `full` lights the squares the statements
allow, `rules` keeps rows and columns to one person, `none` lets anybody stand anywhere, so the check
also looks for people who share one (`clashes` in `shared/play.mjs`). The killer is named on the plan or
the cards themselves (`game.naming`); `Accuse.svelte` only answers a wrong name.
Notes explain themselves once (`PencilSheet.svelte`, `taeterle:notes`). How to play is Folio's
`<ewo-guide>` (`Guide.svelte`): seven full-screen pages that play one small case, `shared/practice.mjs`,
from the body to the name. It opens once on a new device (`taeterle:guide`) and from every "?". The
language switch (`LanguageRow.svelte`) is in the settings.
A solved case is announced by a newspaper extra (`Extra.svelte`), which also leads on to the next one
(`nextAfter` in `shared/shelf.mjs`).
Over plain http `public/boot.js` moves the page to https, its plans with it.

The server (`server/server.mjs`) has no dependencies. It serves the built page, forwards Census and
the feedback button, puts Dashboard's defaults into the page and checks a season's code.

## Run it

```sh
npm install
npm run dev        # http://localhost:8210
npm run build && npm start   # the production server, http://localhost:8211
```

| Script | What it does |
|---|---|
| `npm run dev` | Vite, with the Census forwarder wired in |
| `npm run build` | the static page into `dist/` |
| `npm start` | the production server over `dist/` |
| `npm run check` | svelte-check |
| `npm test` | the fast unit tests (what CI runs) |
| `node ../folio/e2e/run.mjs taeterle` | the browser checks in Chromium and WebKit (`tests/e2e/app.mjs`; needs Folio's checkout next door) |
| `npm run test:sim` | the generator over hundreds of seeds (`SCENE=bahnhof` for one building, so they can run side by side); minutes, not seconds — run it before a push that touches the rules, the clues or the scenes |
| `npm run cases` | replaces the cases in `public/cases.json` that fail the checks, and fills gaps |

## Deploy

A push to **`release`** builds `ghcr.io/ewolution94/taeterle:latest` and the shared Watchtower pulls
it onto the NAS. The stack is `deploy/portainer-stack.yml` — not `docker-compose.yml`, which builds
from source.

| Variable | What it is |
|---|---|
| `PORT` | the port to listen on (8200 on the NAS) |
| `TAETERLE_CENSUS` | where to forward visit counts; unset means nothing is counted |
| `DASHBOARD_URL` | Dashboard, for the family's defaults and the feedback button; unset means the built-in defaults and no button |
| `TAETERLE_ISLAND_CODE` | the island's code while Dashboard has none, for local checks; the dev server's is `insel` |
| `TZ` | `Europe/Berlin` |

## Where things are

```
shared/      the puzzle: scenes, statements, solvers, the generator, the shelf
tools/       cases.mjs builds the shelf, verify-cases.mjs is CI's gate
src/         the app: lib/ (state, language, the furniture glyphs), components/
server/      the production server, Census and feedback forwarders
public/      cases.json, the manifest, the service worker, boot.js, the icons
tests/       *.test.mjs run in CI; *.sim.mjs are the long ones, local only
deploy/      the Portainer stack
```

## A note on the name

This is our own take on an idea that has been around for a while. It is not, and is never called,
any trademarked name — in the app, here, or on the landing page.
