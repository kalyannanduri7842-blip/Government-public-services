import { describe, expect, it } from 'vitest';
import { assessTenderNoticeDays } from '../../services/sprint100/tender-notice-days';

describe('assessTenderNoticeDays', () => {
  it('verifies tender_notice_days compliance inside [14, 90] days', () => {
    const ok = assessTenderNoticeDays({ entityId: 'procurement-01', measured: 52.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessTenderNoticeDays({ entityId: 'procurement-02', measured: 113.8 }).compliant).toBe(false);
  });
});
