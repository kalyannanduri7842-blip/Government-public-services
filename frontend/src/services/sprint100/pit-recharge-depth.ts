/**
 * Validates urban groundwater replenishment norms.
 */
export function checkPitRechargeDepthQuota(alreadyUsed: number, requestedDelta: number) {
  if (!Number.isFinite(alreadyUsed) || alreadyUsed < 0 || !Number.isFinite(requestedDelta) || requestedDelta < 0) {
    throw new Error('Quota arguments must be non-negative');
  }
  const projected = alreadyUsed + requestedDelta;
  return {
    permitted: projected >= 3.0 && projected <= 30.0,
    remainingUnits: Number(Math.max(0, 30.0 - projected).toFixed(2)),
    unit: 'meters' as const,
  };
}
