import { describe, expect, it } from 'vitest';
import { canTransitionApplicationStatus } from '../../services/govops/applicationLifecycle';

describe('canTransitionApplicationStatus', () => {
  it('permits valid review flow and blocks terminal state mutations', () => {
    expect(canTransitionApplicationStatus('SUBMITTED', 'UNDER_REVIEW')).toBe(true);
    expect(canTransitionApplicationStatus('UNDER_REVIEW', 'APPROVED')).toBe(true);
    expect(canTransitionApplicationStatus('APPROVED', 'COMPLETED')).toBe(true);
    expect(canTransitionApplicationStatus('COMPLETED', 'UNDER_REVIEW')).toBe(false);
    expect(canTransitionApplicationStatus('SUBMITTED', 'COMPLETED')).toBe(false);
  });
});
