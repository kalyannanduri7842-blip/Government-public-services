import { describe, expect, it } from 'vitest';
import { checkSolarSubsidyKwQuota } from '../../services/sprint100/solar-subsidy-kw';

describe('checkSolarSubsidyKwQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for solar_subsidy_kw', () => {
    expect(checkSolarSubsidyKwQuota(5.5, 0).permitted).toBe(true);
    expect(checkSolarSubsidyKwQuota(13.7, 1).permitted).toBe(false);
  });
});
