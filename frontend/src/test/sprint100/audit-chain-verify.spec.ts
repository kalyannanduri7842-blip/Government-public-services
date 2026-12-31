import { describe, expect, it } from 'vitest';
import { auditAuditChainVerifyBatch } from '../../services/sprint100/audit-chain-verify';

describe('auditAuditChainVerifyBatch', () => {
  it('computes mean batch value and verifies [100, 100] target', () => {
    expect(auditAuditChainVerifyBatch([100.0, 100.0]).withinTarget).toBe(true);
    expect(auditAuditChainVerifyBatch([103.0, 103.0]).withinTarget).toBe(false);
  });
});
