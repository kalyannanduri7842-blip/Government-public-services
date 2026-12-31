/**
 * Avoids pausing vulnerable monthly pension credits.
 */
export function classifyPensionKycDays(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid pension_kyc_days observation');
  }
  const pct = Number(((observed / Math.max(1, 7)) * 100).toFixed(2));
  const severity =
    observed > 7 ? 'BREACH' : observed < 1 ? 'BELOW_FLOOR' : observed >= 5.5 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
