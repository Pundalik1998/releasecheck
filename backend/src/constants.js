const RELEASE_STEPS = [
  'All relevant GitHub pull requests have been merged',
  'CHANGELOG.md files have been updated',
  'All tests are passing',
  'Releases in Github created',
  'Deployed in demo',
  'Tested thoroughly in demo',
  'Deployed in production',
];

function computeStatus(completedSteps) {
  const total = RELEASE_STEPS.length;
  const completed = completedSteps.filter(Boolean).length;

  if (completed === 0) return 'planned';
  if (completed === total) return 'done';
  return 'ongoing';
}

function normalizeCompletedSteps(steps) {
  const normalized = Array(RELEASE_STEPS.length).fill(false);
  if (Array.isArray(steps)) {
    steps.forEach((value, index) => {
      if (index < RELEASE_STEPS.length) {
        normalized[index] = Boolean(value);
      }
    });
  }
  return normalized;
}

function formatRelease(row) {
  const completedSteps = normalizeCompletedSteps(row.completed_steps);
  return {
    id: row.id,
    name: row.name,
    date: row.date,
    status: computeStatus(completedSteps),
    additionalInfo: row.additional_info || '',
    completedSteps,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

module.exports = {
  RELEASE_STEPS,
  computeStatus,
  normalizeCompletedSteps,
  formatRelease,
};
