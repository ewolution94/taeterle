// What the guide shows has to be a case: one answer, and the killer it names.

import test from 'node:test';
import assert from 'node:assert/strict';
import { practice, practiceCase } from '../shared/practice.mjs';
import { asPlayed } from '../shared/generate.mjs';
import { countSolutions, killerOf } from '../shared/solve.mjs';

test('the guide’s little case has the one answer it shows', () => {
  const found = countSolutions(practice, 4, asPlayed(practice, practiceCase), 3);
  assert.equal(found.count, 1);
  assert.deepEqual(found.first, practiceCase.solution);
  assert.equal(killerOf(practice, practiceCase.solution, practiceCase.victim), practiceCase.killer);
});
