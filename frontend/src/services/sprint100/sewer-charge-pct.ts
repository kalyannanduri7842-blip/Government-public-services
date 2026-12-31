/**
 * Maintains transparent breakdown on water bills.
 */
export function classifySewerChargePct(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid sewer_charge_pct observation');
  }
  const pct = Number(((observed / Math.max(1, 25)) * 100).toFixed(2));
  const severity =
    observed > 25 ? 'BREACH' : observed < 15 ? 'BELOW_FLOOR' : observed >= 22.5 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
