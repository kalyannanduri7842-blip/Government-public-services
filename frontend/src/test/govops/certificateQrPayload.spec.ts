import { describe, expect, it } from 'vitest';
import { encodeCertificateQr, parseCertificateQr } from '../../services/govops/certificateQrPayload';

describe('certificateQrPayload', () => {
  it('encodes and parses valid PII-free verification tokens', () => {
    const token = encodeCertificateQr('CERT-INC-202609', '2026-12-20', 'A1B2C3D4E5F6778899');
    expect(token).toBe('CCV1|CERT-INC-202609|2026-12-20|a1b2c3d4e5f6');
    const parsed = parseCertificateQr(token);
    expect(parsed.valid).toBe(true);
    expect(parsed.certificateId).toBe('CERT-INC-202609');
  });

  it('rejects malformed or tampered tokens', () => {
    expect(parseCertificateQr('CCV1|BAD|2026-12-20|a1b2c3d4e5f6').valid).toBe(false);
    expect(parseCertificateQr('LEGACY|CERT-INC-202609|2026-12-20|a1b2c3d4e5f6').valid).toBe(false);
  });
});
