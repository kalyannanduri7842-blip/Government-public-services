import { describe, expect, it } from 'vitest';
import { checkLibraryVanOnTimeQuota } from '../../services/sprint100/library-van-on-time';

describe('checkLibraryVanOnTimeQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for library_van_on_time', () => {
    expect(checkLibraryVanOnTimeQuota(7.5, 0).permitted).toBe(true);
    expect(checkLibraryVanOnTimeQuota(20.5, 1).permitted).toBe(false);
  });
});
