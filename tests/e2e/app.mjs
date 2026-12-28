// What Folio's runner needs to know about Täterle (folio/e2e/README.md). From development/:
//   node folio/e2e/run.mjs taeterle [--grep words]
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { islandScenes, sceneById, sceneOf } from '../../shared/scenes.mjs';

const KEY = 'taeterle:v2';
const shelf = JSON.parse(readFileSync(new URL('../../public/cases.json', import.meta.url), 'utf8'));
const island = JSON.parse(readFileSync(new URL('../../public/island.json', import.meta.url), 'utf8'));
const caseOf = (id) => shelf.cases.find((k) => k.id === id);
const [first, second, third] = shelf.cases.filter((k) => k.scene === 'mirabeau' && k.difficulty === 'easy');
const other = shelf.cases.find((k) => k.scene !== 'mirabeau' && k.difficulty === 'easy');
// Written by the version that was live on 2026-12-23 (db7059d), played by hand in a browser.
const live = JSON.parse(readFileSync(new URL('live-save.json', import.meta.url), 'utf8'));

const board = (page) => page.locator('.board');
const cell = (page, i) => page.locator('.board button.cell').nth(i);
const card = (page, kase, who) => page.locator('.people li button', { has: page.locator('b', { hasText: new RegExp(`^${sceneOf(kase).cast[who].name.split(' ')[0]}$`) }) });
const kept = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null'), KEY);
const open = async (page, t, id) => {
  await page.goto(`${t.base}/#${id}`);
  await settled(page);
};
/** The cards move until the lettering is in: a test taps faster than that. */
const settled = async (page) => {
  await board(page).waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
};
const place = async (page, kase, who, at = kase.solution[who]) => {
  await card(page, kase, who).click();
  await cell(page, at).click();
};
const suspects = (kase) => kase.solution.map((_, i) => i).filter((i) => i !== kase.victim);
const solve = async (page, kase) => {
  for (const who of suspects(kase)) await place(page, kase, who);
  await page.getByRole('button', { name: 'Name the killer' }).click();
  await card(page, kase, kase.killer).click();
  await page.locator('#extra-title').waitFor();
};

/** Everything a season's door needs: a device that has been let onto the island. */
const LET_IN = { 'taeterle:code': 'e2e island' };
const ferry = (page) => page.locator('[data-ferry]');

export default {
  // The code the ferry asks for here (server/seasons.mjs); in the live app it comes from Dashboard.
  start: { env: () => ({ TAETERLE_ISLAND_CODE: 'e2e island' }) },
  align: ['header', 'main'],
  pages: [
    { name: 'map', path: '/', ready: '.dock' },
    { name: 'case', align: 'the case fills the screen', path: `/#${first.id}`, ready: '.board' },
    { name: 'large case', align: 'the case fills the screen', path: `/#${shelf.cases.find((k) => sceneById(k.scene).n === 9 && k.difficulty === 'easy').id}`, ready: '.board' },
  ],
  themes: ['light'],
  seed: { 'taeterle:guide': 'seen', 'taeterle:notes': 'seen', 'taeterle:welcome': 'seen' },
  storage: [{ key: KEY, value: live, precious: true, told: undefined }],
  sheets: [
    { name: 'settings', opener: (page) => page.getByRole('button', { name: /Settings|Einstellungen/ }) },
    { name: 'settings in a case', page: 'case', opener: (page) => page.getByRole('button', { name: /Settings|Einstellungen/ }) },
  ],

  tests: {
    'the ferry waits for its code, then sails to the island and back': async (t) => {
      t.quiet(/api\/season/); // the wrong code's 403
      const page = await t.page({ ...t.PHONE, reducedMotion: 'no-preference' });
      await page.goto(t.base);
      await page.locator('.dock').waitFor();
      assert.doesNotMatch(await page.content(), /e2e.?island/i, 'the code is in the page');
      assert.equal(await page.locator('.ferry .sign').textContent(), 'Soon');
      await ferry(page).click();
      assert.equal(await page.locator('.isle').count(), 0, 'it sailed without a code');
      await page.getByRole('button', { name: 'Settings' }).click();
      const field = page.locator('form.code input');
      await field.fill('nothing');
      await page.getByRole('button', { name: 'Use it' }).click();
      await page.getByText('no such code').waitFor();
      await field.fill('E2E-Island');
      await page.getByRole('button', { name: 'Use it' }).click();
      await page.locator('.ferry .sign').waitFor({ state: 'detached' });
      await page.waitForTimeout(600);
      await ferry(page).click();
      await page.locator('.voyage').waitFor();
      await page.locator('.isle').waitFor();
      await page.locator('.voyage').waitFor({ state: 'detached', timeout: 9000 });
      assert.equal(await page.evaluate(() => scrollY), 0);
      assert.match(await page.locator('.dock').innerText(), /Cala Dorada Beach/i);
      // Kept: the island is what opens next time. And a tap at sea is enough to be there.
      await page.reload();
      await page.locator('.isle').waitFor();
      await page.locator('.dock').waitFor();
      await ferry(page).click();
      const at = Date.now();
      await page.locator('.voyage').click();
      await page.locator('.town').waitFor();
      await page.locator('.voyage').waitFor({ state: 'detached' });
      assert.ok(Date.now() - at < 1500, 'a tap should skip the crossing');
      assert.match(await page.locator('.dock').innerText(), /Mirabeau/i);
    },
    'a new code shuts the island for whoever came in with the old one, and the save stays': async (t) => {
      t.quiet(/api\/season/); // the old code's 403
      const solved = ['strand-e1', 'strand-e2'];
      const inside = { 'taeterle:place': 'island', [KEY]: JSON.stringify({ solved, progress: {}, saves: {} }) };
      // Let in by a code that isn't the code any more, and by the app from before codes were kept.
      for (const before of [{ 'taeterle:code': 'old one' }, { 'taeterle:seasons': 'island' }]) {
        const page = await t.page({ ...t.PHONE, storage: { ...before, ...inside } });
        await page.goto(t.base);
        await page.getByText('The island has a new code').waitFor();
        assert.equal(await page.locator('.isle').count(), 0);
        assert.equal(await page.locator('.ferry .sign').textContent(), 'Soon');
        assert.deepEqual((await kept(page)).solved, solved);
        await page.getByRole('button', { name: 'Settings' }).click();
        await page.locator('form.code input').fill('e2e island');
        await page.getByRole('button', { name: 'Use it' }).click();
        await page.locator('.ferry .sign').waitFor({ state: 'detached' });
        await page.waitForTimeout(600);
        await ferry(page).click();
        await page.locator('.isle').waitFor();
        await page.getByText('2 of 300').waitFor();
        // Inside, the field is still there, last of all, and a wrong code takes nothing away.
        await page.locator('.voyage').waitFor({ state: 'detached' });
        await page.getByRole('button', { name: 'Settings' }).click();
        assert.ok(await page.locator('form.code').evaluate((el) => !el.closest('section').nextElementSibling));
        await page.locator('form.code input').fill('nothing');
        await page.getByRole('button', { name: 'Use it' }).click();
        await page.getByText('no such code').waitFor();
        assert.equal(await page.locator('.isle').count(), 1);
      }
    },
    'without a connection the island stays open': async (t) => {
      t.quiet(/api\/season/);
      const page = await t.page({ ...t.PHONE, storage: { ...LET_IN, 'taeterle:place': 'island' } });
      await page.route('**/api/season', (route) => route.abort());
      await page.goto(t.base);
      await page.locator('.isle').waitFor();
      await page.waitForTimeout(500);
      assert.equal(await page.locator('.isle').count(), 1);
    },
    'after the swipe back the sheet a case was opened from is there to tap; the arrow goes to the map': async (t) => {
      const page = await t.page({ ...t.PHONE });
      // What Safari says of its own swipe.
      await page.addInitScript(() => addEventListener('popstate', (event) => window.swiped && Object.defineProperty(event, 'hasUAVisualTransition', { value: true })));
      await page.goto(t.base);
      await page.locator('.dock').waitFor();
      const into = async (name) => {
        await page.locator('ewo-sheet .case', { hasText: '1' }).nth(name).click();
        await settled(page);
      };
      await page.getByRole('button', { name: /^Sunset Villa/ }).click();
      await into(0);
      await page.evaluate(() => (window.swiped = true));
      await page.goBack();
      await page.locator('.dock').waitFor();
      await into(1);
      assert.equal(new URL(page.url()).hash, '#abendrot-m1');
      await page.evaluate(() => (window.swiped = false));
      await page.locator('header button').first().click();
      await page.locator('.dock').waitFor();
      await page.waitForTimeout(400);
      assert.equal(await page.locator('ewo-sheet[open]').count(), 0);
    },
    'the first time on the island a postcard says what is new, once': async (t) => {
      for (const [size, reducedMotion] of [[t.PHONE, 'no-preference'], [{ viewport: { width: 320, height: 568 } }, 'reduce'], [{ viewport: { width: 1440, height: 900 } }, 'reduce']]) {
        const page = await t.page({ ...size, storage: { ...LET_IN, 'taeterle:welcome': '' }, reducedMotion });
        await page.goto(t.base);
        await page.locator('.dock').waitFor();
        const card = page.getByRole('dialog', { name: /Welcome to Santa Limonia/ });
        assert.equal(await card.count(), 0, 'in the town there is nothing to welcome to');
        await ferry(page).click();
        if (reducedMotion === 'no-preference') {
          await page.locator('.voyage').waitFor();
          assert.equal(await card.count(), 0, 'not before the ferry has landed');
        }
        await card.waitFor({ timeout: 9000 });
        assert.match(await card.innerText(), /300[\s\S]*ten places/);
        const go = card.getByRole('button', { name: 'Explore the island' });
        assert.ok(await go.evaluate((el) => el === document.activeElement));
        await go.click();
        await card.waitFor({ state: 'detached' });
        await ferry(page).click();
        await page.locator('.voyage').click({ timeout: 1500 }).catch(() => {});
        await page.locator('.town').waitFor();
        await page.locator('.voyage').waitFor({ state: 'detached' });
        await ferry(page).click();
        await page.locator('.voyage').click({ timeout: 1500 }).catch(() => {});
        await page.locator('.isle').waitFor();
        await page.locator('.voyage').waitFor({ state: 'detached' });
        await page.waitForTimeout(300);
        assert.equal(await card.count(), 0, 'once is enough');
      }
    },
    'a case in every place on the island can be played to its end': async (t) => {
      const solved = island.cases.map((k) => k.id).filter((id) => !/-m10$/.test(id));
      const page = await t.page({ ...t.PHONE, storage: { ...LET_IN, [KEY]: JSON.stringify({ solved, progress: {}, saves: {} }) } });
      for (const scene of islandScenes) {
        const kase = island.cases.find((k) => k.id === `${scene.id}-m10`);
        await open(page, t, kase.id);
        for (const who of suspects(kase)) await place(page, kase, who);
        if (kase.rules?.length) assert.match(await page.locator('.people .rule').getAttribute('class'), /done/, kase.id);
        await page.getByRole('button', { name: 'Name the killer' }).click();
        await card(page, kase, kase.killer).click();
        await page.locator('#extra-title').waitFor();
      }
    },
    'with less motion the ferry is simply there': async (t) => {
      const page = await t.page({ ...t.PHONE, storage: LET_IN, reducedMotion: 'reduce' });
      await page.goto(t.base);
      await page.locator('.dock').waitFor();
      await ferry(page).click();
      await page.locator('.isle').waitFor({ timeout: 1500 });
      assert.equal(await page.locator('.voyage').count(), 0);
    },
    'an island case: its own people, the rule for all ticked in the end, and the next one after it': async (t) => {
      const solvedBefore = island.cases.filter((k) => /-[emh][12]$/.test(k.id)).map((k) => k.id);
      const page = await t.page({ ...t.PHONE, storage: { ...LET_IN, [KEY]: JSON.stringify({ solved: solvedBefore, progress: {}, saves: {} }) } });
      const kase = island.cases.find((k) => k.id === 'strand-m3');
      await open(page, t, kase.id);
      const names = await page.locator('.people li button b').allTextContents();
      assert.deepEqual(names.toSorted(), sceneOf(kase).cast.map((p) => p.name.split(' ')[0]).sort());
      const rule = page.locator('.people .rule');
      assert.match(await rule.innerText(), /someone in every room/i);
      // The sea is no place to stand.
      await card(page, kase, suspects(kase)[0]).click();
      const sea = sceneOf(kase).room.findIndex((r) => sceneOf(kase).areas[r].closed);
      await cell(page, sea).click({ force: true });
      assert.equal(await page.locator('.board .tok').count(), 1);
      await card(page, kase, suspects(kase)[0]).click();
      for (const who of suspects(kase)) await place(page, kase, who);
      assert.match(await rule.getAttribute('class'), /done/);
      await page.getByRole('button', { name: 'Name the killer' }).click();
      await card(page, kase, kase.killer).click();
      await page.locator('#extra-title').waitFor();
      await page.goBack();
      await page.locator('.isle').waitFor();
    },
    'an island case fills the screen and nothing sticks out, at every size': async (t) => {
      const solved = island.cases.map((k) => k.id).filter((id) => !/3$/.test(id));
      for (const [width, height] of [[320, 568], [375, 667], [390, 844], [820, 1180], [1024, 768], [1440, 900]]) {
        const page = await t.page({ viewport: { width, height }, storage: { ...LET_IN, [KEY]: JSON.stringify({ solved, progress: {}, saves: {} }) } });
        for (const id of islandScenes.map((scene) => `${scene.id}-${scene.n % 2 ? 'h' : 'e'}3`)) {
          await open(page, t, id);
          const [wide, plan] = await page.evaluate(() => [document.documentElement.scrollWidth, document.querySelector('.board').getBoundingClientRect().toJSON()]);
          assert.ok(wide <= width, `${id} at ${width}: ${wide} wide`);
          assert.ok(plan.left >= 0 && plan.right <= width && plan.width >= 230, `${id} at ${width}: the plan is ${plan.width}`);
        }
      }
    },
    "the victim's card comes first, and somebody fits on the bunk": async (t) => {
      const kase = caseOf('wendelstein-m1');
      const page = await t.page({ ...t.PHONE });
      await open(page, t, kase.id);
      const names = (id) => sceneById(caseOf(id).scene).cast[caseOf(id).victim].name.split(' ')[0];
      assert.equal(await page.locator('.people li b').first().textContent(), names(kase.id));
      const who = suspects(kase)[0];
      for (const at of [3, 4]) {
        if (at === 4) await cell(page, 3).click();
        else await card(page, kase, who).click();
        await cell(page, at).click();
        assert.match(await cell(page, at).getAttribute('aria-label'), new RegExp(sceneById('wendelstein').cast[who].name));
      }
      const later = shelf.cases.find((k) => k.victim > 3 && k.id.endsWith('-e1'))?.id ?? 'kolibri-e2';
      await open(page, t, later);
      await page.waitForFunction((name) => document.querySelector('.people li b')?.textContent === name, names(later));
    },
    "a save this version can't read is put aside before the first move writes over it": async (t) => {
      const page = await t.page({ ...t.PHONE, storage: { [KEY]: '{"solved":["a' } });
      await page.goto(`${t.base}/#${first.id}`);
      await settled(page);
      await place(page, first, suspects(first)[0]);
      await t.until(() => page.evaluate((key) => localStorage.getItem(key)?.includes('progress'), KEY), 'the move kept');
      assert.equal(await page.evaluate((key) => localStorage.getItem(`${key}:unread`), KEY), '{"solved":["a');
    },
    'a save from the version before opens with everything on it': async (t) => {
      const page = await t.page({ ...t.PHONE, storage: { [KEY]: JSON.stringify(live) } });
      await page.goto(t.base);
      await page.locator('.dock').waitFor();
      assert.match(await page.locator('header .block span').innerText(), new RegExp(`${live.solved.length} of 300`));
      const [id, plan] = Object.entries(live.progress).sort((a, b) => b[1].when - a[1].when)[0];
      await page.locator('.dock').click();
      await settled(page);
      assert.equal(new URL(page.url()).hash, `#${id}`);
      assert.equal(await page.locator('.board .tok').count(), plan.at.filter((c) => c >= 0).length);
      // One more move writes the lot again: nothing else may change.
      const free = plan.at.findIndex((c) => c < 0);
      await place(page, caseOf(id), free);
      const now = await kept(page);
      assert.deepEqual(now.solved, live.solved);
      assert.deepEqual(now.saves, live.saves);
      assert.deepEqual(now.progress[id].at.filter((_, i) => i !== free), plan.at.filter((_, i) => i !== free));
      assert.deepEqual(now.progress[id].marks, plan.marks);
      assert.deepEqual(now.progress[id].who, plan.who);
    },
    'solving a case opens the next one, and both hold': async (t) => {
      const page = await t.page(t.PHONE);
      await open(page, t, first.id);
      await solve(page, first);
      assert.deepEqual((await kept(page)).solved, [first.id]);
      await page.getByRole('button', { name: /^Next case/ }).click();
      await page.locator('#extra-title').waitFor({ state: 'detached' });
      assert.equal(new URL(page.url()).hash, `#${second.id}`);
      await place(page, second, suspects(second)[0]);
      await page.goBack();
      await page.locator('.dock').waitFor();
      await page.reload();
      await page.locator('.dock').waitFor();
      assert.match(await page.locator('header .block span').innerText(), /^1 of 300/);
      const now = await kept(page);
      assert.deepEqual(Object.keys(now.progress), [second.id]);
    },
    'two tabs: a case solved in one stays solved when the other is played on': async (t) => {
      const one = await t.page(t.DESK);
      await open(one, t, other.id);
      const two = await one.context().newPage();
      await open(two, t, first.id);
      await solve(two, first);
      await place(one, other, suspects(other)[0]);
      const now = await kept(one);
      assert.deepEqual(now.solved, [first.id], "the other tab's solved case is gone");
      assert.ok(now.progress[other.id]);
      // And the map in the second tab knows of the case left open in the first.
      await two.getByRole('button', { name: 'To the map' }).click();
      await two.locator('.dock.open').waitFor({ timeout: 3000 });
    },
    'two tabs: a save point set in one is still there after a move in the other': async (t) => {
      const one = await t.page(t.DESK);
      await open(one, t, first.id);
      const two = await one.context().newPage();
      await open(two, t, other.id);
      await place(two, other, suspects(other)[0]);
      await two.getByRole('button', { name: 'Save' }).click();
      await place(one, first, suspects(first)[0]);
      const now = await kept(one);
      assert.ok(now.saves[other.id], "the other tab's save point is gone");
      assert.ok(now.progress[other.id], "the other tab's plan is gone");
    },
    'a solved case is kept once the full storage has room again': async (t) => {
      const page = await t.page(t.DESK);
      await open(page, t, first.id);
      await page.evaluate(() => {
        window.realSet = Storage.prototype.setItem;
        Storage.prototype.setItem = () => {
          throw new DOMException('full', 'QuotaExceededError');
        };
      });
      await solve(page, first);
      await page.evaluate(() => void (Storage.prototype.setItem = window.realSet));
      await page.getByRole('button', { name: /^Next case/ }).click();
      await page.locator('#extra-title').waitFor({ state: 'detached' });
      await place(page, second, suspects(second)[0]);
      assert.deepEqual((await kept(page)).solved, [first.id]);
    },
    'an address with a stray % is still the map': async (t) => {
      const page = await t.page(t.DESK);
      await page.goto(`${t.base}/#100%`);
      await page.locator('.dock').waitFor({ timeout: 4000 });
    },
    'a locked case stays shut, also when its address is typed into an open page': async (t) => {
      const page = await t.page(t.DESK);
      await page.goto(`${t.base}/#${third.id}`);
      await page.locator('.dock').waitFor();
      await page.evaluate((id) => (location.hash = id), third.id);
      await page.waitForTimeout(400);
      assert.equal(await board(page).count(), 0, 'the locked case opened');
      assert.ok(await page.locator('.dock').isVisible());
    },
    'reloading inside a case adds no steps to the way back': async (t) => {
      const page = await t.page(t.DESK);
      await page.goto(t.base);
      await page.locator('.dock').click();
      await settled(page);
      const before = await page.evaluate(() => history.length);
      for (let i = 0; i < 3; i++) {
        await page.reload();
        await settled(page);
      }
      assert.equal(await page.evaluate(() => history.length), before);
      await page.getByRole('button', { name: 'Back' }).click();
      await page.locator('.dock').waitFor();
      assert.equal(new URL(page.url()).hash, '');
    },
    'the cases come back by themselves after a dropped connection': async (t) => {
      t.quiet(/cases\.json|ERR_FAILED|Load failed|access control/);
      const page = await t.page(t.DESK);
      let drops = 0;
      await page.route('**/cases.json', (route) => (drops++ < 1 ? route.abort() : route.continue()));
      await page.goto(t.base);
      await page.locator('.dock').waitFor({ timeout: 8000 });
    },
    'undo, the save point and starting over': async (t) => {
      const page = await t.page(t.PHONE);
      await open(page, t, first.id);
      const [a, b] = suspects(first);
      const people = () => page.locator('.board .tok').count();
      await place(page, first, a);
      await page.getByRole('button', { name: 'Save' }).click();
      await place(page, first, b);
      assert.equal(await people(), 3);
      await page.getByRole('button', { name: 'Reset' }).click();
      await page.getByRole('button', { name: 'Back to the saved game' }).click();
      await t.until(async () => (await people()) === 2, 'the save point');
      await page.getByRole('button', { name: 'Undo' }).click();
      assert.equal(await people(), 3);
      await page.waitForTimeout(400);
      await page.getByRole('button', { name: 'Reset' }).click();
      await page.getByRole('button', { name: 'Start over' }).click();
      await t.until(async () => (await people()) === 1, 'an empty plan');
      const now = await kept(page);
      assert.equal(now.progress[first.id], undefined);
      assert.ok(now.saves[first.id]);
    },
    'a line drawn with the pencil is one step, also when the case is left half-way': async (t) => {
      const page = await t.page(t.DESK);
      await open(page, t, first.id);
      await page.getByRole('button', { name: 'Pencil' }).click();
      const box = await board(page).boundingBox();
      const n = sceneById(first.scene).n;
      const at = (i) => [box.x + ((i % n) + 0.5) * (box.width / n), box.y + (Math.floor(i / n) + 0.5) * (box.height / n)];
      const row = [...Array(n).keys()].find((r) => ![...Array(n).keys()].some((c) => sceneById(first.scene).objects.some((o) => o.cell === r * n + c) || first.solution[first.victim] === r * n + c)) ?? 0;
      await page.mouse.move(...at(row * n));
      await page.mouse.down();
      await page.mouse.move(...at(row * n + 2), { steps: 4 });
      await page.mouse.move(...at(row * n + n - 1), { steps: 6 });
      await page.mouse.up();
      const marks = await page.locator('.board .mark.out').count();
      assert.ok(marks >= 3, `${marks} squares crossed off`);
      await page.getByRole('button', { name: 'Undo' }).click();
      assert.equal(await page.locator('.board .mark.out').count(), 0);
      // Half a line, and the browser's back in the middle of it.
      await page.mouse.move(...at(row * n));
      await page.mouse.down();
      await page.mouse.move(...at(row * n + 3), { steps: 4 });
      await page.evaluate(() => history.back());
      await page.locator('.dock').waitFor();
      await page.mouse.up();
      await open(page, t, first.id);
      await place(page, first, suspects(first)[0]).catch(() => {});
      assert.equal(await page.locator('.board').count(), 1);
    },
    'the victim to be placed: the whole case that way': async (t) => {
      const page = await t.page({ ...t.PHONE, storage: { 'taeterle:victim': 'place' } });
      await open(page, t, first.id);
      assert.equal(await page.locator('.board .tok').count(), 0);
      for (const who of first.solution.keys()) await place(page, first, who);
      await page.getByRole('button', { name: 'Name the killer' }).click();
      await card(page, first, first.killer).click();
      await page.locator('#extra-title').waitFor();
      assert.deepEqual((await kept(page)).solved, [first.id]);
    },
  },
};
