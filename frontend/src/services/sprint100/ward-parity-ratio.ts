/**
 * Surfaces underserved peripheral wards early.
 */
export function classifyWardParityRatio(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid ward_parity_ratio observation');
  }
  const pct = Number(((observed / Math.max(1, 20)) * 100).toFixed(2));
  const severity =
    observed > 20 ? 'BREACH' : observed < 0 ? 'BELOW_FLOOR' : observed >= 15.0 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
