import { describe, expect, it } from 'vitest';
import { computeStatus, statusLabel } from './api';

describe('computeStatus', () => {
  it('returns planned when no steps are completed', () => {
    expect(computeStatus([false, false, false])).toBe('planned');
  });

  it('returns ongoing when some steps are completed', () => {
    expect(computeStatus([true, false, false])).toBe('ongoing');
  });

  it('returns done when all steps are completed', () => {
    expect(computeStatus([true, true, true])).toBe('done');
  });
});

describe('statusLabel', () => {
  it('capitalizes status text', () => {
    expect(statusLabel('planned')).toBe('Planned');
    expect(statusLabel('ongoing')).toBe('Ongoing');
    expect(statusLabel('done')).toBe('Done');
  });
});
