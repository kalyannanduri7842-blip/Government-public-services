import { describe, expect, it } from 'vitest';
import { metEmergencyResponseSla } from '../../services/govops25/ambulance-dispatch-sla';

describe('metEmergencyResponseSla', () => {
  it('applies 8-minute urban and 18-minute rural SLA thresholds', () => {
    expect(metEmergencyResponseSla(7.5, true)).toBe(true);
    expect(metEmergencyResponseSla(12, true)).toBe(false);
    expect(metEmergencyResponseSla(16, false)).toBe(true);
  });
});
