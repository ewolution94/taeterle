// The island's door: what the page is told, and who gets in.

import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { createSeasons, plain } from '../server/seasons.mjs';

const configWith = (values) => ({ get: () => ({ values: { lang: 'de', island: false, islandCode: '', ...values } }) });

/** The body of the last answer. */
let said;

async function ask(seasons, code, from = '1.2.3.4') {
  const req = Object.assign(Readable.from([typeof code === 'string' ? JSON.stringify({ code }) : code.raw]), {
    url: '/api/season', method: 'POST', headers: { 'cf-connecting-ip': from }, socket: {},
  });
  let status = 0;
  const res = { writeHead: (s) => ((status = s), res), end: (text) => ((said = JSON.parse(text)), res) };
  assert.equal(await seasons.handle(req, res), true);
  return status;
}

test('the page hears whether the island is open, and never the code', () => {
  const page = (values) => createSeasons({ config: configWith(values) }).inject('<html><head></head></html>');
  assert.match(page({}), /"island":"closed"/);
  assert.match(page({ islandCode: 'Limone 7' }), /"island":"code"/);
  assert.match(page({ islandCode: 'Limone 7', island: true }), /"island":"open"/);
  for (const values of [{ islandCode: 'Limone 7' }, { islandCode: 'Limone 7', island: true }]) assert.doesNotMatch(page(values), /limone|islandCode/i);
  assert.match(page({}), /"lang":"de"/);
});

test('the code opens it however it is typed, and nothing else does', async () => {
  const seasons = createSeasons({ config: configWith({ islandCode: 'Limone-7' }) });
  assert.equal(await ask(seasons, ' limone 7'), 200);
  assert.equal(await ask(seasons, 'limone'), 403);
  assert.equal(await ask(seasons, ''), 403);
  assert.equal(await ask(seasons, { raw: 'no json' }), 403);
  assert.equal(await ask(seasons, { raw: `{"code":"${'x'.repeat(900)}"}` }), 403);
  assert.equal(plain('LIMONE–7'), 'limone7');
});

test('a code that was changed is refused as one, a missing code is not the same', async () => {
  const values = { islandCode: 'ferry' };
  const seasons = createSeasons({ config: configWith(values) });
  assert.equal(await ask(seasons, 'ferry'), 200);
  const changed = createSeasons({ config: configWith({ islandCode: 'pier' }) });
  assert.equal(await ask(changed, 'ferry'), 403);
  assert.deepEqual(said, { door: 'code' });
  assert.equal(await ask(createSeasons({ config: configWith({}) }), 'ferry'), 403);
  assert.deepEqual(said, { door: 'closed' });
});

test('without a code nobody gets in, with an open island everybody does', async () => {
  assert.equal(await ask(createSeasons({ config: configWith({}) }), ''), 403);
  assert.equal(await ask(createSeasons({ config: configWith({ island: true }) }), ''), 200);
});

test('ten wrong ones from one address and it has to wait; others needn’t', async () => {
  let at = 0;
  const seasons = createSeasons({ config: configWith({ islandCode: 'a1' }), now: () => at });
  for (let i = 0; i < 10; i++) assert.equal(await ask(seasons, `x${i}`), 403);
  assert.equal(await ask(seasons, 'a1'), 429);
  assert.equal(await ask(seasons, 'a1', '5.6.7.8'), 200);
  at = 11 * 60_000;
  assert.equal(await ask(seasons, 'a1'), 200);
});
