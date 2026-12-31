import { describe, expect, it } from 'vitest';
import { assessMutationFeeDays } from '../../services/sprint100/mutation-fee-days';

describe('assessMutationFeeDays', () => {
  it('verifies mutation_fee_days compliance inside [1, 15] days', () => {
    const ok = assessMutationFeeDays({ entityId: 'billing-01', measured: 8.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessMutationFeeDays({ entityId: 'billing-02', measured: 20.2 }).compliant).toBe(false);
  });
});
