import { describe, expect, it } from 'vitest';
import { calculatePropertyTax } from '../../services/govops25/property-tax-rebate';

describe('calculatePropertyTax', () => {
  it('applies early payment and green compliance tax rebates cleanly', () => {
    expect(calculatePropertyTax(1000, 10, true, true)).toBe(8500);
  });
});
