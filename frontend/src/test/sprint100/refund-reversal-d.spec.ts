import { describe, expect, it } from 'vitest';
import { auditRefundReversalDBatch } from '../../services/sprint100/refund-reversal-d';

describe('auditRefundReversalDBatch', () => {
  it('computes mean batch value and verifies [1, 7] target', () => {
    expect(auditRefundReversalDBatch([4.0, 4.0]).withinTarget).toBe(true);
    expect(auditRefundReversalDBatch([10.0, 10.0]).withinTarget).toBe(false);
  });
});
