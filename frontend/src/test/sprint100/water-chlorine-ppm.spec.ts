import { describe, expect, it } from 'vitest';
import { auditWaterChlorinePpmBatch } from '../../services/sprint100/water-chlorine-ppm';

describe('auditWaterChlorinePpmBatch', () => {
  it('computes mean batch value and verifies [0.2, 1.0] target', () => {
    expect(auditWaterChlorinePpmBatch([0.6, 0.6]).withinTarget).toBe(true);
    expect(auditWaterChlorinePpmBatch([4.0, 4.0]).withinTarget).toBe(false);
  });
});
