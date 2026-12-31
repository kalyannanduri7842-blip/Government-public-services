import { describe, expect, it } from 'vitest';
import { classifyVaccineColdchain } from '../../services/sprint100/vaccine-coldchain';

describe('classifyVaccineColdchain', () => {
  it('flags healthy vs breach states for vaccine_coldchain', () => {
    expect(classifyVaccineColdchain('rec-1', 5.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyVaccineColdchain('rec-2', 11.0).severity).toBe('BREACH');
  });
});
