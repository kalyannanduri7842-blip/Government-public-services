/**
 * Prevents monsoon billboard structural collapses.
 */
export function checkHoardingWindKphQuota(alreadyUsed: number, requestedDelta: number) {
  if (!Number.isFinite(alreadyUsed) || alreadyUsed < 0 || !Number.isFinite(requestedDelta) || requestedDelta < 0) {
    throw new Error('Quota arguments must be non-negative');
  }
  const projected = alreadyUsed + requestedDelta;
  return {
    permitted: projected >= 140 && projected <= 260,
    remainingUnits: Number(Math.max(0, 260 - projected).toFixed(2)),
    unit: 'km_h' as const,
  };
}
