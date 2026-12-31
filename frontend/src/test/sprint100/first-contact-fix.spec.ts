import { describe, expect, it } from 'vitest';
import { auditFirstContactFixBatch } from '../../services/sprint100/first-contact-fix';

describe('auditFirstContactFixBatch', () => {
  it('computes mean batch value and verifies [60, 100] target', () => {
    expect(auditFirstContactFixBatch([80.0, 80.0]).withinTarget).toBe(true);
    expect(auditFirstContactFixBatch([113.0, 113.0]).withinTarget).toBe(false);
  });
});
