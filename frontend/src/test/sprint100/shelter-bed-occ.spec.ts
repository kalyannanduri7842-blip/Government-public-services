import { describe, expect, it } from 'vitest';
import { checkShelterBedOccQuota } from '../../services/sprint100/shelter-bed-occ';

describe('checkShelterBedOccQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for shelter_bed_occ', () => {
    expect(checkShelterBedOccQuota(42.5, 0).permitted).toBe(true);
    expect(checkShelterBedOccQuota(111.5, 1).permitted).toBe(false);
  });
});
