export interface FeeWaiverInput {
  readonly baseFee: number;
  readonly belowPovertyLine: boolean;
  readonly applicantAge: number;
  readonly disabilityPct: number;
}

export interface FeeWaiverQuote {
  readonly baseFee: number;
  readonly waiverPct: number;
  readonly discountAmount: number;
  readonly payableFee: number;
  readonly appliedRule: 'BPL_FULL_WAIVER' | 'PWD_CONCESSION' | 'SENIOR_CITIZEN_CONCESSION' | 'STANDARD_TARIFF';
}

/**
 * Calculates public service fee payable after applying non-stacking statutory waivers.
 */
export function calculateFeeWaiver(input: FeeWaiverInput): FeeWaiverQuote {
  if (!Number.isFinite(input.baseFee) || input.baseFee < 0) {
    throw new Error('baseFee must be non-negative');
  }
  if (input.applicantAge < 0 || input.applicantAge > 130 || input.disabilityPct < 0 || input.disabilityPct > 100) {
    throw new Error('Invalid applicant age or disability percentage');
  }

  let waiverPct = 0;
  let appliedRule: FeeWaiverQuote['appliedRule'] = 'STANDARD_TARIFF';
  if (input.belowPovertyLine) {
    waiverPct = 100;
    appliedRule = 'BPL_FULL_WAIVER';
  } else if (input.disabilityPct >= 40) {
    waiverPct = 50;
    appliedRule = 'PWD_CONCESSION';
  } else if (input.applicantAge >= 60) {
    waiverPct = 50;
    appliedRule = 'SENIOR_CITIZEN_CONCESSION';
  }

  const discountAmount = Number(((input.baseFee * waiverPct) / 100).toFixed(2));
  const payableFee = Number(Math.max(0, input.baseFee - discountAmount).toFixed(2));
  return {
    baseFee: Number(input.baseFee.toFixed(2)),
    waiverPct,
    discountAmount,
    payableFee,
    appliedRule,
  };
}
