import { describe, expect, it } from 'vitest';
import { assessOpenDataFreshH } from '../../services/sprint100/open-data-fresh-h';

describe('assessOpenDataFreshH', () => {
  it('verifies open_data_fresh_h compliance inside [1, 24] hours', () => {
    const ok = assessOpenDataFreshH({ entityId: 'analytics-01', measured: 12.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessOpenDataFreshH({ entityId: 'analytics-02', measured: 31.9 }).compliant).toBe(false);
  });
});
