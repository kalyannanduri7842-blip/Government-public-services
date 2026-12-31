import { describe, expect, it } from 'vitest';
import { assessBridgeInspectM } from '../../services/sprint100/bridge-inspect-m';

describe('assessBridgeInspectM', () => {
  it('verifies bridge_inspect_m compliance inside [1, 12] months', () => {
    const ok = assessBridgeInspectM({ entityId: 'infrastructure-01', measured: 6.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessBridgeInspectM({ entityId: 'infrastructure-02', measured: 16.3 }).compliant).toBe(false);
  });
});
