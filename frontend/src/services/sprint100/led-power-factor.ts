/**
 * Reduces municipal reactive grid power penalties.
 */
export function checkLedPowerFactorQuota(alreadyUsed: number, requestedDelta: number) {
  if (!Number.isFinite(alreadyUsed) || alreadyUsed < 0 || !Number.isFinite(requestedDelta) || requestedDelta < 0) {
    throw new Error('Quota arguments must be non-negative');
  }
  const projected = alreadyUsed + requestedDelta;
  return {
    permitted: projected >= 0.95 && projected <= 1.0,
    remainingUnits: Number(Math.max(0, 1.0 - projected).toFixed(2)),
    unit: 'pf' as const,
  };
}
