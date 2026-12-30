import { describe, expect, it } from 'vitest';
import { computeTradeLicenseTotal } from '../../services/govops25/trade-license-penalty';

describe('computeTradeLicenseTotal', () => {
  it('enforces grace window and escalating renewal surcharges', () => {
    expect(computeTradeLicenseTotal(2000, 20)).toBe(2000);
    expect(computeTradeLicenseTotal(2000, 45)).toBe(2300);
    expect(computeTradeLicenseTotal(2000, 120)).toBe(2700);
  });
});
