import { describe, expect, it } from 'vitest';
import { assessTipperGpsUptime } from '../../services/sprint100/tipper-gps-uptime';

describe('assessTipperGpsUptime', () => {
  it('verifies tipper_gps_uptime compliance inside [95, 100] pct', () => {
    const ok = assessTipperGpsUptime({ entityId: 'sanitation-01', measured: 97.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessTipperGpsUptime({ entityId: 'sanitation-02', measured: 103.0 }).compliant).toBe(false);
  });
});
