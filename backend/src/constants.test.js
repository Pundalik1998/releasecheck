const test = require('node:test');
const assert = require('node:assert/strict');
const {
  RELEASE_STEPS,
  computeStatus,
  normalizeCompletedSteps,
  formatRelease,
} = require('./constants');

test('computeStatus returns planned when no steps completed', () => {
  assert.equal(computeStatus(Array(RELEASE_STEPS.length).fill(false)), 'planned');
});

test('computeStatus returns ongoing when some steps completed', () => {
  const steps = Array(RELEASE_STEPS.length).fill(false);
  steps[0] = true;
  assert.equal(computeStatus(steps), 'ongoing');
});

test('computeStatus returns done when all steps completed', () => {
  assert.equal(computeStatus(Array(RELEASE_STEPS.length).fill(true)), 'done');
});

test('normalizeCompletedSteps pads and truncates input', () => {
  assert.deepEqual(normalizeCompletedSteps([true]), [
    true,
    false,
    false,
    false,
    false,
    false,
    false,
  ]);
});

test('formatRelease maps database row to API shape', () => {
  const formatted = formatRelease({
    id: 1,
    name: 'Version 1.0.1',
    date: '2022-09-20',
    additional_info: 'Notes',
    completed_steps: [true, true, true, true, true, true, true],
    created_at: '2022-09-01T00:00:00.000Z',
    updated_at: '2022-09-01T00:00:00.000Z',
  });

  assert.equal(formatted.status, 'done');
  assert.equal(formatted.additionalInfo, 'Notes');
  assert.equal(formatted.completedSteps.length, RELEASE_STEPS.length);
});
