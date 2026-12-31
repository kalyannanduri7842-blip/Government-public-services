import { describe, expect, it } from 'vitest';
import { assessConstructionMesh } from '../../services/sprint100/construction-mesh';

describe('assessConstructionMesh', () => {
  it('verifies construction_mesh compliance inside [100, 100] pct', () => {
    const ok = assessConstructionMesh({ entityId: 'licensing-01', measured: 100.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessConstructionMesh({ entityId: 'licensing-02', measured: 103.0 }).compliant).toBe(false);
  });
});
