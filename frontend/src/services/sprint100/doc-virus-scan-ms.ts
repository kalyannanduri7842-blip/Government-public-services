/**
 * Keeps citizen PDF/PNG uploads sanitized.
 */
export function checkDocVirusScanMsQuota(alreadyUsed: number, requestedDelta: number) {
  if (!Number.isFinite(alreadyUsed) || alreadyUsed < 0 || !Number.isFinite(requestedDelta) || requestedDelta < 0) {
    throw new Error('Quota arguments must be non-negative');
  }
  const projected = alreadyUsed + requestedDelta;
  return {
    permitted: projected >= 10 && projected <= 600,
    remainingUnits: Number(Math.max(0, 600 - projected).toFixed(2)),
    unit: 'ms' as const,
  };
}
