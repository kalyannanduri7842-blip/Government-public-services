import { describe, expect, it } from 'vitest';
import { classifySewerChargePct } from '../../services/sprint100/sewer-charge-pct';

describe('classifySewerChargePct', () => {
  it('flags healthy vs breach states for sewer_charge_pct', () => {
    expect(classifySewerChargePct('rec-1', 20.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifySewerChargePct('rec-2', 29.0).severity).toBe('BREACH');
  });
});
