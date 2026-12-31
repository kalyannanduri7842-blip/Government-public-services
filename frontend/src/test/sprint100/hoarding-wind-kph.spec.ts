import { describe, expect, it } from 'vitest';
import { checkHoardingWindKphQuota } from '../../services/sprint100/hoarding-wind-kph';

describe('checkHoardingWindKphQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for hoarding_wind_kph', () => {
    expect(checkHoardingWindKphQuota(200.0, 0).permitted).toBe(true);
    expect(checkHoardingWindKphQuota(297.0, 1).permitted).toBe(false);
  });
});
