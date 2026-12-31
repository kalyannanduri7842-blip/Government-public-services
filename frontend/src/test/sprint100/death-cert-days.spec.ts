import { describe, expect, it } from 'vitest';
import { checkDeathCertDaysQuota } from '../../services/sprint100/death-cert-days';

describe('checkDeathCertDaysQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for death_cert_days', () => {
    expect(checkDeathCertDaysQuota(3.0, 0).permitted).toBe(true);
    expect(checkDeathCertDaysQuota(8.0, 1).permitted).toBe(false);
  });
});
