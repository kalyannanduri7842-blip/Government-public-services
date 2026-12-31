import { describe, expect, it } from 'vitest';
import { checkPitRechargeDepthQuota } from '../../services/sprint100/pit-recharge-depth';

describe('checkPitRechargeDepthQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for pit_recharge_depth', () => {
    expect(checkPitRechargeDepthQuota(16.5, 0).permitted).toBe(true);
    expect(checkPitRechargeDepthQuota(39.1, 1).permitted).toBe(false);
  });
});
