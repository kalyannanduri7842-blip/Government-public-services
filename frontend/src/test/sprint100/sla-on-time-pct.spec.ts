import { describe, expect, it } from 'vitest';
import { checkSlaOnTimePctQuota } from '../../services/sprint100/sla-on-time-pct';

describe('checkSlaOnTimePctQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for sla_on_time_pct', () => {
    expect(checkSlaOnTimePctQuota(95.0, 0).permitted).toBe(true);
    expect(checkSlaOnTimePctQuota(104.0, 1).permitted).toBe(false);
  });
});
