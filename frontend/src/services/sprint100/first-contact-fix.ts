/**
 * Measures municipal field crew responsiveness.
 */
export function auditFirstContactFixBatch(readings: readonly number[]) {
  if (readings.length === 0) return { count: 0, averageValue: 0, withinTarget: false };
  let sum = 0;
  for (const r of readings) {
    if (!Number.isFinite(r) || r < 0) throw new Error('Invalid batch sample for first_contact_fix');
    sum += r;
  }
  const averageValue = Number((sum / readings.length).toFixed(2));
  return {
    count: readings.length,
    averageValue,
    withinTarget: averageValue >= 60 && averageValue <= 100,
  };
}
