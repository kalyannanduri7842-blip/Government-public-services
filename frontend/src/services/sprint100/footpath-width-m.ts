/**
 * Protects accessible barrier-free urban walkways.
 */
export function classifyFootpathWidthM(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid footpath_width_m observation');
  }
  const pct = Number(((observed / Math.max(1, 10.0)) * 100).toFixed(2));
  const severity =
    observed > 10.0 ? 'BREACH' : observed < 1.8 ? 'BELOW_FLOOR' : observed >= 7.95 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
