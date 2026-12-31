import { describe, expect, it } from 'vitest';
import { assessDomicileVerifyD } from '../../services/sprint100/domicile-verify-d';

describe('assessDomicileVerifyD', () => {
  it('verifies domicile_verify_d compliance inside [1, 10] days', () => {
    const ok = assessDomicileVerifyD({ entityId: 'certificates-01', measured: 5.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessDomicileVerifyD({ entityId: 'certificates-02', measured: 13.7 }).compliant).toBe(false);
  });
});
