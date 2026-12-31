import { describe, expect, it } from 'vitest';
import { auditBirthCorrSlaDBatch } from '../../services/sprint100/birth-corr-sla-d';

describe('auditBirthCorrSlaDBatch', () => {
  it('computes mean batch value and verifies [1, 7] target', () => {
    expect(auditBirthCorrSlaDBatch([4.0, 4.0]).withinTarget).toBe(true);
    expect(auditBirthCorrSlaDBatch([10.0, 10.0]).withinTarget).toBe(false);
  });
});
