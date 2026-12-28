import { describe, expect, it } from 'vitest';
import { calculateFeeWaiver } from '../../services/govops/feeWaiverPolicy';

describe('calculateFeeWaiver', () => {
  it('grants full BPL waiver without double-stacking', () => {
    const q = calculateFeeWaiver({ baseFee: 250, belowPovertyLine: true, applicantAge: 68, disabilityPct: 50 });
    expect(q.waiverPct).toBe(100);
    expect(q.payableFee).toBe(0);
    expect(q.appliedRule).toBe('BPL_FULL_WAIVER');
  });

  it('applies senior citizen concession at 60+ and standard tariff otherwise', () => {
    const senior = calculateFeeWaiver({ baseFee: 150, belowPovertyLine: false, applicantAge: 62, disabilityPct: 0 });
    expect(senior.payableFee).toBe(75);
    expect(senior.appliedRule).toBe('SENIOR_CITIZEN_CONCESSION');

    const regular = calculateFeeWaiver({ baseFee: 150, belowPovertyLine: false, applicantAge: 34, disabilityPct: 10 });
    expect(regular.payableFee).toBe(150);
  });
});
