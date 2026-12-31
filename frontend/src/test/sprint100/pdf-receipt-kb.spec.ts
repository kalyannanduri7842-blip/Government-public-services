import { describe, expect, it } from 'vitest';
import { auditPdfReceiptKbBatch } from '../../services/sprint100/pdf-receipt-kb';

describe('auditPdfReceiptKbBatch', () => {
  it('computes mean batch value and verifies [5, 180] target', () => {
    expect(auditPdfReceiptKbBatch([92.5, 92.5]).withinTarget).toBe(true);
    expect(auditPdfReceiptKbBatch([233.5, 233.5]).withinTarget).toBe(false);
  });
});
