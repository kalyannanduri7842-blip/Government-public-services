import { describe, expect, it } from 'vitest';
import { classifyCasteValidityD } from '../../services/sprint100/caste-validity-d';

describe('classifyCasteValidityD', () => {
  it('flags healthy vs breach states for caste_validity_d', () => {
    expect(classifyCasteValidityD('rec-1', 15.5).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyCasteValidityD('rec-2', 39.7).severity).toBe('BREACH');
  });
});
