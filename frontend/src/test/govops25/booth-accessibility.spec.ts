import { describe, expect, it } from 'vitest';
import { isCenterFullyAccessible } from '../../services/govops25/booth-accessibility';

describe('isCenterFullyAccessible', () => {
  it('enforces ADA/national 1:12 (<=8.3%) wheelchair ramp gradient', () => {
    expect(isCenterFullyAccessible(7.5, true, true)).toBe(true);
    expect(isCenterFullyAccessible(11.0, true, true)).toBe(false);
  });
});
