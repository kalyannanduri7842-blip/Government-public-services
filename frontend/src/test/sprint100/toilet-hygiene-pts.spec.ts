import { describe, expect, it } from 'vitest';
import { checkToiletHygienePtsQuota } from '../../services/sprint100/toilet-hygiene-pts';

describe('checkToiletHygienePtsQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for toilet_hygiene_pts', () => {
    expect(checkToiletHygienePtsQuota(4.5, 0).permitted).toBe(true);
    expect(checkToiletHygienePtsQuota(8.0, 1).permitted).toBe(false);
  });
});
