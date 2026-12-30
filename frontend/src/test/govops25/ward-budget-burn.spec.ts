import { describe, expect, it } from 'vitest';
import { assessWardBudget } from '../../services/govops25/ward-budget-burn';

describe('assessWardBudget', () => {
  it('flags budget overruns and Q4 under-utilization cleanly', () => {
    expect(assessWardBudget(1000, 1050, 80).flag).toBe('OVERRUN_FREEZE');
    expect(assessWardBudget(1000, 300, 85).flag).toBe('UNDER_UTILIZED');
  });
});
