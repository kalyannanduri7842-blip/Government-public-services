import { describe, expect, it } from 'vitest';
import { auditScholarshipDbtDBatch } from '../../services/sprint100/scholarship-dbt-d';

describe('auditScholarshipDbtDBatch', () => {
  it('computes mean batch value and verifies [1, 14] target', () => {
    expect(auditScholarshipDbtDBatch([7.5, 7.5]).withinTarget).toBe(true);
    expect(auditScholarshipDbtDBatch([18.9, 18.9]).withinTarget).toBe(false);
  });
});
