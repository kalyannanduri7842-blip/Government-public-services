import { describe, expect, it } from 'vitest';
import { classifyAbcClinicSlots } from '../../services/sprint100/abc-clinic-slots';

describe('classifyAbcClinicSlots', () => {
  it('flags healthy vs breach states for abc_clinic_slots', () => {
    expect(classifyAbcClinicSlots('rec-1', 60.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyAbcClinicSlots('rec-2', 125.0).severity).toBe('BREACH');
  });
});
