import { describe, expect, it } from 'vitest';
import { isKycDocUnexpired } from '../../services/govops25/kyc-doc-expiry';

describe('isKycDocUnexpired', () => {
  it('rejects expired ID proofs cleanly', () => {
    expect(isKycDocUnexpired('2027-01-15', '2026-12-30')).toBe(true);
    expect(isKycDocUnexpired('2026-12-01', '2026-12-30')).toBe(false);
  });
});
