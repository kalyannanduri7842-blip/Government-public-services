import { describe, expect, it } from 'vitest';
import { verifyBuildingFar } from '../../services/govops25/building-far-check';

describe('verifyBuildingFar', () => {
  it('checks zone FAR cap and minimum road setback cleanly', () => {
    expect(verifyBuildingFar(360, 200, 2.0, 3.5, 3.0)).toEqual({ computedFar: 1.8, compliant: true });
    expect(verifyBuildingFar(450, 200, 2.0, 3.5, 3.0).compliant).toBe(false);
  });
});
