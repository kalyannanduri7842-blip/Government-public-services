import { describe, expect, it } from 'vitest';
import { auditWaterMeterReadDBatch } from '../../services/sprint100/water-meter-read-d';

describe('auditWaterMeterReadDBatch', () => {
  it('computes mean batch value and verifies [1, 60] target', () => {
    expect(auditWaterMeterReadDBatch([30.5, 30.5]).withinTarget).toBe(true);
    expect(auditWaterMeterReadDBatch([78.7, 78.7]).withinTarget).toBe(false);
  });
});
