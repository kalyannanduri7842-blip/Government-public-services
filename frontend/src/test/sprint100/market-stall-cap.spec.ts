import { describe, expect, it } from 'vitest';
import { assessMarketStallCap } from '../../services/sprint100/market-stall-cap';

describe('assessMarketStallCap', () => {
  it('verifies market_stall_cap compliance inside [10, 500] currency', () => {
    const ok = assessMarketStallCap({ entityId: 'licensing-01', measured: 255.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessMarketStallCap({ entityId: 'licensing-02', measured: 648.0 }).compliant).toBe(false);
  });
});
