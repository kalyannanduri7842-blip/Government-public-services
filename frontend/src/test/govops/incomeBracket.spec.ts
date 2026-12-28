import { describe, expect, it } from 'vitest';
import { assessHouseholdIncome } from '../../services/govops/incomeBracket';

describe('assessHouseholdIncome', () => {
  it('detects EWS eligibility below ceiling and rejects non-EWS upper slabs', () => {
    const ews = assessHouseholdIncome({ salary: 540000, agriculture: 120000, pension: 0, rental: 60000 });
    expect(ews.bracket).toBe('EWS_ELIGIBLE');
    expect(ews.ewsEligible).toBe(true);

    const middle = assessHouseholdIncome({ salary: 950000, agriculture: 0, pension: 0, rental: 0 });
    expect(middle.ewsEligible).toBe(false);
    expect(middle.bracket).toBe('MIDDLE_INCOME');
  });

  it('throws on negative income streams', () => {
    expect(() => assessHouseholdIncome({ salary: -1, agriculture: 0, pension: 0, rental: 0 })).toThrow();
  });
});
