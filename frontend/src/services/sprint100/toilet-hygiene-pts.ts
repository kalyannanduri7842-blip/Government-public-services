/**
 * Tracks sanitation inspector cleanliness ratings.
 */
export function checkToiletHygienePtsQuota(alreadyUsed: number, requestedDelta: number) {
  if (!Number.isFinite(alreadyUsed) || alreadyUsed < 0 || !Number.isFinite(requestedDelta) || requestedDelta < 0) {
    throw new Error('Quota arguments must be non-negative');
  }
  const projected = alreadyUsed + requestedDelta;
  return {
    permitted: projected >= 4.0 && projected <= 5.0,
    remainingUnits: Number(Math.max(0, 5.0 - projected).toFixed(2)),
    unit: 'score' as const,
  };
}
