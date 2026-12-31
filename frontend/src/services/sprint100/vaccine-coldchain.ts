/**
 * Protects primary clinic vaccine potency nonstop.
 */
export function classifyVaccineColdchain(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid vaccine_coldchain observation');
  }
  const pct = Number(((observed / Math.max(1, 8.0)) * 100).toFixed(2));
  const severity =
    observed > 8.0 ? 'BREACH' : observed < 2.0 ? 'BELOW_FLOOR' : observed >= 6.5 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
