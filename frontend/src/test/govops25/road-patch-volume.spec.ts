import { describe, expect, it } from 'vitest';
import { estimateAsphaltMetricTons } from '../../services/govops25/road-patch-volume';

describe('estimateAsphaltMetricTons', () => {
  it('estimates asphalt repair material weight accurately', () => {
    expect(estimateAsphaltMetricTons(2.5, 2.0, 10)).toBe(1.2);
  });
});
