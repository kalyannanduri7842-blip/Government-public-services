/**
 * Audits contractor street cleaning coverage logs.
 */
export function classifyStreetSweepKm(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid street_sweep_km observation');
  }
  const pct = Number(((observed / Math.max(1, 100)) * 100).toFixed(2));
  const severity =
    observed > 100 ? 'BREACH' : observed < 85 ? 'BELOW_FLOOR' : observed >= 96.25 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
