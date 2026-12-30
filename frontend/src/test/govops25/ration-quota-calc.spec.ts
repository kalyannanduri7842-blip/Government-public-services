import { describe, expect, it } from 'vitest';
import { calculateRationQuotaKg } from '../../services/govops25/ration-quota-calc';

describe('calculateRationQuotaKg', () => {
  it('computes AAY flat 35kg and PHH 5kg-per-member monthly quotas', () => {
    expect(calculateRationQuotaKg('AAY', 3)).toBe(35);
    expect(calculateRationQuotaKg('PHH', 4)).toBe(20);
  });
});
