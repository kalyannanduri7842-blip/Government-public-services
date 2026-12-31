import { describe, expect, it } from 'vitest';
import { classifyRetentionHoldPct } from '../../services/sprint100/retention-hold-pct';

describe('classifyRetentionHoldPct', () => {
  it('flags healthy vs breach states for retention_hold_pct', () => {
    expect(classifyRetentionHoldPct('rec-1', 7.5).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyRetentionHoldPct('rec-2', 13.0).severity).toBe('BREACH');
  });
});
