/**
 * Prepares district depots for cyclone/flood relief.
 */
export function classifyReliefGrainDays(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid relief_grain_days observation');
  }
  const pct = Number(((observed / Math.max(1, 180)) * 100).toFixed(2));
  const severity =
    observed > 180 ? 'BREACH' : observed < 30 ? 'BELOW_FLOOR' : observed >= 142.5 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
