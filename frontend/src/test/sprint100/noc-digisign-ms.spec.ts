import { describe, expect, it } from 'vitest';
import { auditNocDigisignMsBatch } from '../../services/sprint100/noc-digisign-ms';

describe('auditNocDigisignMsBatch', () => {
  it('computes mean batch value and verifies [10, 600] target', () => {
    expect(auditNocDigisignMsBatch([305.0, 305.0]).withinTarget).toBe(true);
    expect(auditNocDigisignMsBatch([778.0, 778.0]).withinTarget).toBe(false);
  });
});
