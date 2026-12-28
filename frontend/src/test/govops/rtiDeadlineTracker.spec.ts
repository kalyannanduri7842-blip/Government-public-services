import { describe, expect, it } from 'vitest';
import { evaluateRtiDeadline } from '../../services/govops/rtiDeadlineTracker';

describe('evaluateRtiDeadline', () => {
  it('enforces 2-day urgent limit and 35-day transferred limit', () => {
    expect(evaluateRtiDeadline(1, true, true)).toEqual({
      statutoryLimitDays: 2,
      remainingDays: 1,
      alertState: 'DUE_SOON',
    });
    expect(evaluateRtiDeadline(20, false, true)).toEqual({
      statutoryLimitDays: 35,
      remainingDays: 15,
      alertState: 'ON_TRACK',
    });
    expect(evaluateRtiDeadline(31, false, false).alertState).toBe('OVERDUE');
  });
});
