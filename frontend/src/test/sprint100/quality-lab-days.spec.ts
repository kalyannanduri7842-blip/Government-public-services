import { describe, expect, it } from 'vitest';
import { assessQualityLabDays } from '../../services/sprint100/quality-lab-days';

describe('assessQualityLabDays', () => {
  it('verifies quality_lab_days compliance inside [1, 10] days', () => {
    const ok = assessQualityLabDays({ entityId: 'procurement-01', measured: 5.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessQualityLabDays({ entityId: 'procurement-02', measured: 13.7 }).compliant).toBe(false);
  });
});
