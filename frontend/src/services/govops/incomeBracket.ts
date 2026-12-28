export interface HouseholdIncomeStreams {
  readonly salary: number;
  readonly agriculture: number;
  readonly pension: number;
  readonly rental: number;
}

export interface IncomeAssessment {
  readonly totalAnnualIncome: number;
  readonly bracket: 'BPL_PRIORITY' | 'EWS_ELIGIBLE' | 'MIDDLE_INCOME' | 'STANDARD';
  readonly validityMonths: number;
  readonly ewsEligible: boolean;
}

/**
 * Sums declared household income sources and determines certificate eligibility slab.
 */
export function assessHouseholdIncome(streams: HouseholdIncomeStreams): IncomeAssessment {
  const values = [streams.salary, streams.agriculture, streams.pension, streams.rental];
  if (values.some((v) => !Number.isFinite(v) || v < 0)) {
    throw new Error('All income components must be finite non-negative numbers');
  }
  const total = Number(values.reduce((acc, v) => acc + v, 0).toFixed(2));
  if (total <= 120000) {
    return { totalAnnualIncome: total, bracket: 'BPL_PRIORITY', validityMonths: 12, ewsEligible: true };
  }
  if (total <= 800000) {
    return { totalAnnualIncome: total, bracket: 'EWS_ELIGIBLE', validityMonths: 12, ewsEligible: true };
  }
  if (total <= 1800000) {
    return { totalAnnualIncome: total, bracket: 'MIDDLE_INCOME', validityMonths: 12, ewsEligible: false };
  }
  return { totalAnnualIncome: total, bracket: 'STANDARD', validityMonths: 24, ewsEligible: false };
}
