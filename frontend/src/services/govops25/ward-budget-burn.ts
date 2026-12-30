export function assessWardBudget(allocatedAmount: number, spentPlusCommitted: number, fiscalYearElapsedPct: number) {
  if (allocatedAmount <= 0 || spentPlusCommitted < 0 || fiscalYearElapsedPct < 0 || fiscalYearElapsedPct > 100) {
    throw new Error('Invalid ward budget args');
  }
  const utilizationPct = Number(((spentPlusCommitted / allocatedAmount) * 100).toFixed(2));
  const flag = utilizationPct > 100 ? 'OVERRUN_FREEZE' : fiscalYearElapsedPct >= 75 && utilizationPct < 40 ? 'UNDER_UTILIZED' : 'ON_PACE';
  return { utilizationPct, flag };
}
