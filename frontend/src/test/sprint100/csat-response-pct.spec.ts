import { describe, expect, it } from 'vitest';
import { assessCsatResponsePct } from '../../services/sprint100/csat-response-pct';

describe('assessCsatResponsePct', () => {
  it('verifies csat_response_pct compliance inside [30, 100] pct', () => {
    const ok = assessCsatResponsePct({ entityId: 'analytics-01', measured: 65.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessCsatResponsePct({ entityId: 'analytics-02', measured: 122.0 }).compliant).toBe(false);
  });
});
