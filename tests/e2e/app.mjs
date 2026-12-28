// What Folio's runner needs to know about Täterle (folio/e2e/README.md). From development/:
//   node folio/e2e/run.mjs taeterle [--grep words]
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sceneById } from '../../shared/scenes.mjs';

const KEY = 'taeterle:v2';
const shelf = JSON.parse(readFileSync(new URL('../../public/cases.json', import.meta.url), 'utf8'));
const caseOf = (id) => shelf.cases.find((k) => k.id === id);
const [first, second, third] = shelf.cases.filter((k) => k.scene === 'mirabeau' && k.difficulty === 'easy');
const other = shelf.cases.find((k) => k.scene !== 'mirabeau' && k.difficulty === 'easy');
// Written by the version that was live on 2026-12-23 (db7059d), played by hand in a browser.
const live = JSON.parse(readFileSync(new URL('live-save.json', import.meta.url), 'utf8'));

const board = (page) => page.locator('.board');
const cell = (page, i) => page.locator('.board button.cell').nth(i);
const card = (page, kase, who) => page.locator('.people li button', { has: page.locator('b', { hasText: new RegExp(`^${sceneById(kase.scene).cast[who].name.split(' ')[0]}$`) }) });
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

export default {
  align: ['header', 'main'],
  pages: [
    { name: 'map', path: '/', ready: '.dock' },
    { name: 'case', align: 'the case fills the screen', path: `/#${first.id}`, ready: '.board' },
    { name: 'large case', align: 'the case fills the screen', path: `/#${shelf.cases.find((k) => sceneById(k.scene).n === 9 && k.difficulty === 'easy').id}`, ready: '.board' },
  ],
  themes: ['light'],
  seed: { 'taeterle:guide': 'seen', 'taeterle:notes': 'seen' },
  storage: [{ key: KEY, value: live, precious: true, told: undefined }],
  sheets: [
    { name: 'settings', opener: (page) => page.getByRole('button', { name: /Settings|Einstellungen/ }) },
    { name: 'settings in a case', page: 'case', opener: (page) => page.getByRole('button', { name: /Settings|Einstellungen/ }) },
  ],

  tests: {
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
