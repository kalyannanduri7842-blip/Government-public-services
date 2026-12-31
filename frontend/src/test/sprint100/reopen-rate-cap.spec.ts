import { describe, expect, it } from 'vitest';
import { checkReopenRateCapQuota } from '../../services/sprint100/reopen-rate-cap';

describe('checkReopenRateCapQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for reopen_rate_cap', () => {
    expect(checkReopenRateCapQuota(3.0, 0).permitted).toBe(true);
    expect(checkReopenRateCapQuota(9.0, 1).permitted).toBe(false);
  });
});
