export function computeTradeLicenseTotal(baseAnnualFee: number, daysPastExpiry: number): number {
  if (baseAnnualFee < 0 || daysPastExpiry < 0) throw new Error('Invalid renewal arguments');
  const pct = daysPastExpiry <= 30 ? 0 : daysPastExpiry <= 90 ? 0.15 : 0.35;
  return Number((baseAnnualFee * (1 + pct)).toFixed(2));
}
