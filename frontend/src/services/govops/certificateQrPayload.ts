export interface ParsedCertificateQr {
  readonly valid: boolean;
  readonly certificateId: string;
  readonly issuedIso: string;
  readonly digestPrefix: string;
}

/**
 * Formats a compact PII-free certificate verification payload for QR code rendering.
 */
export function encodeCertificateQr(certificateId: string, issuedIso: string, digestHex: string): string {
  if (!/^CERT-[A-Z0-9-]{4,24}$/.test(certificateId)) {
    throw new Error('Invalid certificateId format');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(issuedIso)) {
    throw new Error('Invalid ISO date');
  }
  if (!/^[a-fA-F0-9]{12,64}$/.test(digestHex)) {
    throw new Error('Invalid hex digest');
  }
  return `CCV1|${certificateId}|${issuedIso}|${digestHex.slice(0, 12).toLowerCase()}`;
}

/**
 * Parses and validates an attestation QR verification payload.
 */
export function parseCertificateQr(payload: string): ParsedCertificateQr {
  const parts = payload.trim().split('|');
  if (
    parts.length !== 4 ||
    parts[0] !== 'CCV1' ||
    !/^CERT-[A-Z0-9-]{4,24}$/.test(parts[1]) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(parts[2]) ||
    !/^[a-f0-9]{12}$/.test(parts[3])
  ) {
    return { valid: false, certificateId: '', issuedIso: '', digestPrefix: '' };
  }
  return { valid: true, certificateId: parts[1], issuedIso: parts[2], digestPrefix: parts[3] };
}
