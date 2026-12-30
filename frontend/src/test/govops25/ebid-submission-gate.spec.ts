import { describe, expect, it } from 'vitest';
import { canAcceptProcurementBid } from '../../services/govops25/ebid-submission-gate';

describe('canAcceptProcurementBid', () => {
  it('accepts signed bids up to exact cutoff and rejects late bids', () => {
    expect(canAcceptProcurementBid(1000, 1000, true)).toBe(true);
    expect(canAcceptProcurementBid(1001, 1000, true)).toBe(false);
  });
});
