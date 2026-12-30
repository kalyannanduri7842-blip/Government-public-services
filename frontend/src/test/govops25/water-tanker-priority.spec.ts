import { describe, expect, it } from 'vitest';
import { scoreWaterTankerUrgency } from '../../services/govops25/water-tanker-priority';

describe('scoreWaterTankerUrgency', () => {
  it('prioritizes acute multi-day outages serving clinics or schools', () => {
    expect(scoreWaterTankerUrgency(3, 200, true)).toBe(75);
    expect(scoreWaterTankerUrgency(5, 500, true)).toBe(100);
  });
});
