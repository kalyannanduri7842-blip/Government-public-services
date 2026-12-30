import { describe, expect, it } from 'vitest';
import { estimateStampDuty } from '../../services/govops25/stamp-duty-calc';

describe('estimateStampDuty', () => {
  it('applies standard 6% and 5% grantee concession accurately', () => {
    expect(estimateStampDuty(1000000, false)).toBe(60000);
    expect(estimateStampDuty(1000000, true)).toBe(50000);
  });
});
