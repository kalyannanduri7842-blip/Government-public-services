/**
 * Tracks district verification committee backlogs.
 */
export function classifyCasteValidityD(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid caste_validity_d observation');
  }
  const pct = Number(((observed / Math.max(1, 30)) * 100).toFixed(2));
  const severity =
    observed > 30 ? 'BREACH' : observed < 1 ? 'BELOW_FLOOR' : observed >= 22.75 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
