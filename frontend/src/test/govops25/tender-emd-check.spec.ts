import { describe, expect, it } from 'vitest';
import { isTenderEmdCompliant } from '../../services/govops25/tender-emd-check';

describe('isTenderEmdCompliant', () => {
  it('enforces 2% EMD floor except MSME exempt bidders', () => {
    expect(isTenderEmdCompliant(500000, 10000, false)).toBe(true);
    expect(isTenderEmdCompliant(500000, 5000, false)).toBe(false);
    expect(isTenderEmdCompliant(500000, 0, true)).toBe(true);
  });
});
