import { describe, expect, it } from 'vitest';
import { assessAdminMfaEnforced } from '../../services/sprint100/admin-mfa-enforced';

describe('assessAdminMfaEnforced', () => {
  it('verifies admin_mfa_enforced compliance inside [100, 100] pct', () => {
    const ok = assessAdminMfaEnforced({ entityId: 'security-01', measured: 100.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessAdminMfaEnforced({ entityId: 'security-02', measured: 103.0 }).compliant).toBe(false);
  });
});
