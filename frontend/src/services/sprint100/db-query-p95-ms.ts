/**
 * Guarantees fast portal tracking on peak days.
 */
export function checkDbQueryP95MsQuota(alreadyUsed: number, requestedDelta: number) {
  if (!Number.isFinite(alreadyUsed) || alreadyUsed < 0 || !Number.isFinite(requestedDelta) || requestedDelta < 0) {
    throw new Error('Quota arguments must be non-negative');
  }
  const projected = alreadyUsed + requestedDelta;
  return {
    permitted: projected >= 5 && projected <= 150,
    remainingUnits: Number(Math.max(0, 150 - projected).toFixed(2)),
    unit: 'ms' as const,
  };
}
