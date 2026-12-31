import { describe, expect, it } from 'vitest';
import { classifyPetLicenseYr } from '../../services/sprint100/pet-license-yr';

describe('classifyPetLicenseYr', () => {
  it('flags healthy vs breach states for pet_license_yr', () => {
    expect(classifyPetLicenseYr('rec-1', 1.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyPetLicenseYr('rec-2', 4.0).severity).toBe('BREACH');
  });
});
