import { describe, expect, it } from 'vitest';
import { checkLedPowerFactorQuota } from '../../services/sprint100/led-power-factor';

describe('checkLedPowerFactorQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for led_power_factor', () => {
    expect(checkLedPowerFactorQuota(0.97, 0).permitted).toBe(true);
    expect(checkLedPowerFactorQuota(4.0, 1).permitted).toBe(false);
  });
});
