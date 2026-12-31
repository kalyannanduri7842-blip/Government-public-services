import { describe, expect, it } from 'vitest';
import { auditParkingLotEvPctBatch } from '../../services/sprint100/parking-lot-ev-pct';

describe('auditParkingLotEvPctBatch', () => {
  it('computes mean batch value and verifies [10, 100] target', () => {
    expect(auditParkingLotEvPctBatch([55.0, 55.0]).withinTarget).toBe(true);
    expect(auditParkingLotEvPctBatch([128.0, 128.0]).withinTarget).toBe(false);
  });
});
