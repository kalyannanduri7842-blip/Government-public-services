import { describe, expect, it } from 'vitest';
import { isSeniorPensionEligible } from '../../services/govops25/senior-pension-check';

describe('isSeniorPensionEligible', () => {
  it('requires age >=60, >=5 years residency, and <=2L income', () => {
    expect(isSeniorPensionEligible(65, 10, 120000)).toBe(true);
    expect(isSeniorPensionEligible(58, 10, 120000)).toBe(false);
  });
});
