// public/boot.js runs before the page draws. Over plain http it takes the visitor to https, with
// whatever the device kept there.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../public/boot.js', import.meta.url), 'utf8');

function run(address, kept) {
  const url = new URL(address);
  const store = new Map(kept ? [['taeterle:v2', kept]] : []);
  const seen = { went: null, address: null, store };
  const location = Object.assign(
    Object.fromEntries(['protocol', 'hostname', 'host', 'pathname', 'search', 'hash'].map((k) => [k, url[k]])),
    { replace: (to) => (seen.went = to) },
  );
  vm.runInNewContext(source, {
    location,
    history: { replaceState: (_s, _t, to) => (seen.address = to) },
    localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    document: { getElementById: () => null, documentElement: { classList: { add() {} }, dataset: {}, style: {} }, addEventListener() {} },
    navigator: {},
    matchMedia: () => ({ matches: false }),
    addEventListener() {},
  });
  return seen;
}

const plans = JSON.stringify({ solved: ['mirabeau-e1'], progress: {}, saves: {} });

test('over http the page moves to https and brings its plans along', () => {
  const { went } = run('http://taeterle.ewolution.cloud/#mirabeau-e1', plans);
  assert.match(went, /^https:\/\/taeterle\.ewolution\.cloud\/#from-http=/);
  const arrived = run(went, null);
  assert.equal(arrived.went, null);
  assert.equal(arrived.store.get('taeterle:v2'), plans);
  assert.equal(arrived.address, '/');
});

test('with nothing kept, the case in the link survives the move', () => {
  assert.equal(run('http://taeterle.ewolution.cloud/#mirabeau-e1', null).went, 'https://taeterle.ewolution.cloud/#mirabeau-e1');
});

test('plans from http never overwrite the ones already there, and rubbish is dropped', () => {
  const mine = JSON.stringify({ solved: ['kolibri-m2'], progress: {} });
  const to = `https://taeterle.ewolution.cloud/#from-http=${encodeURIComponent(plans)}`;
  assert.equal(run(to, mine).store.get('taeterle:v2'), mine);
  assert.equal(run('https://taeterle.ewolution.cloud/#from-http=%7B%7D', null).store.size, 0);
});

test('https and a local address stay where they are', () => {
  assert.equal(run('https://taeterle.ewolution.cloud/', plans).went, null);
  assert.equal(run('http://localhost:8210/', plans).went, null);
  assert.equal(run('http://192.168.178.36:8200/', plans).went, null);
});
