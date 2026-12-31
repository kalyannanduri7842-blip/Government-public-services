import { describe, expect, it } from 'vitest';
import { auditParkMoisturePctBatch } from '../../services/sprint100/park-moisture-pct';

describe('auditParkMoisturePctBatch', () => {
  it('computes mean batch value and verifies [30, 55] target', () => {
    expect(auditParkMoisturePctBatch([42.5, 42.5]).withinTarget).toBe(true);
    expect(auditParkMoisturePctBatch([63.5, 63.5]).withinTarget).toBe(false);
  });
});
