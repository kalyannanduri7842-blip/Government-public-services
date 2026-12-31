import { describe, expect, it } from 'vitest';
import { auditPortalUptimePctBatch } from '../../services/sprint100/portal-uptime-pct';

describe('auditPortalUptimePctBatch', () => {
  it('computes mean batch value and verifies [99.9, 100] target', () => {
    expect(auditPortalUptimePctBatch([99.95, 99.95]).withinTarget).toBe(true);
    expect(auditPortalUptimePctBatch([103.0, 103.0]).withinTarget).toBe(false);
  });
});
