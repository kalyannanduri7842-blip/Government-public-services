import { describe, expect, it } from 'vitest';
import { checkReceiptUpiMsQuota } from '../../services/sprint100/receipt-upi-ms';

describe('checkReceiptUpiMsQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for receipt_upi_ms', () => {
    expect(checkReceiptUpiMsQuota(760.0, 0).permitted).toBe(true);
    expect(checkReceiptUpiMsQuota(1945.0, 1).permitted).toBe(false);
  });
});
