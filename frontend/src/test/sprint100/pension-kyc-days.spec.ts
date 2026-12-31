import { describe, expect, it } from 'vitest';
import { classifyPensionKycDays } from '../../services/sprint100/pension-kyc-days';

describe('classifyPensionKycDays', () => {
  it('flags healthy vs breach states for pension_kyc_days', () => {
    expect(classifyPensionKycDays('rec-1', 4.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyPensionKycDays('rec-2', 10.0).severity).toBe('BREACH');
  });
});
