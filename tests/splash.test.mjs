// The splash's style and its switch come from development/plans/splash-rollout in two pieces, and an
// older switch still shows and lifts the splash without ever starting its move. Keep them in step.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

test('the switch starts the move the style waits for', () => {
  assert.match(read('index.html'), /\.splash-go #splash \.p0 \{ animation-name/);
  assert.match(read('public/boot.js'), /classList\.add\('splash-go'\)/);
});
