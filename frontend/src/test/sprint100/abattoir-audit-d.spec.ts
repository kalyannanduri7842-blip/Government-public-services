import { describe, expect, it } from 'vitest';
import { assessAbattoirAuditD } from '../../services/sprint100/abattoir-audit-d';

describe('assessAbattoirAuditD', () => {
  it('verifies abattoir_audit_d compliance inside [1, 30] days', () => {
    const ok = assessAbattoirAuditD({ entityId: 'health-01', measured: 15.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessAbattoirAuditD({ entityId: 'health-02', measured: 39.7 }).compliant).toBe(false);
  });
});
