import { describe, expect, it } from 'vitest';
import { classifyPublicGrievanceH } from '../../services/sprint100/public-grievance-h';

describe('classifyPublicGrievanceH', () => {
  it('flags healthy vs breach states for public_grievance_h', () => {
    expect(classifyPublicGrievanceH('rec-1', 0.5).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyPublicGrievanceH('rec-2', 4.0).severity).toBe('BREACH');
  });
});
