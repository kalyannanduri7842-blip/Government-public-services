import { describe, expect, it } from 'vitest';
import { checkJurisdictionGeoFence } from '../../services/govops/jurisdictionGeoFence';

describe('checkJurisdictionGeoFence', () => {
  it('accepts local civic pins within radius and flags far-away pins', () => {
    const inside = checkJurisdictionGeoFence(17.4126, 78.4772, 17.385, 78.4867, 25);
    expect(inside.validCoordinates).toBe(true);
    expect(inside.insideJurisdiction).toBe(true);

    const far = checkJurisdictionGeoFence(19.076, 72.8777, 17.385, 78.4867, 25);
    expect(far.validCoordinates).toBe(true);
    expect(far.insideJurisdiction).toBe(false);
  });

  it('rejects impossible GPS ranges', () => {
    expect(checkJurisdictionGeoFence(120, 78, 17.38, 78.48, 25).validCoordinates).toBe(false);
  });
});
