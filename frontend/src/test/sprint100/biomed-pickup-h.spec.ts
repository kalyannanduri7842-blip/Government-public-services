import { describe, expect, it } from 'vitest';
import { assessBiomedPickupH } from '../../services/sprint100/biomed-pickup-h';

describe('assessBiomedPickupH', () => {
  it('verifies biomed_pickup_h compliance inside [1, 24] hours', () => {
    const ok = assessBiomedPickupH({ entityId: 'sanitation-01', measured: 12.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessBiomedPickupH({ entityId: 'sanitation-02', measured: 31.9 }).compliant).toBe(false);
  });
});
