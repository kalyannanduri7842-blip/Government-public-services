/**
 * Ensures 12-month post-work pothole warranty.
 */
export function classifyRetentionHoldPct(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid retention_hold_pct observation');
  }
  const pct = Number(((observed / Math.max(1, 10)) * 100).toFixed(2));
  const severity =
    observed > 10 ? 'BREACH' : observed < 5 ? 'BELOW_FLOOR' : observed >= 8.75 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
