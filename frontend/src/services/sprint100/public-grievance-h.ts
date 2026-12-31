/**
 * Guarantees transparent intake tracking number.
 */
export function classifyPublicGrievanceH(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid public_grievance_h observation');
  }
  const pct = Number(((observed / Math.max(1, 1)) * 100).toFixed(2));
  const severity =
    observed > 1 ? 'BREACH' : observed < 0 ? 'BELOW_FLOOR' : observed >= 0.75 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
