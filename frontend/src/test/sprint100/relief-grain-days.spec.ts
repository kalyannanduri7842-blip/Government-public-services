import { describe, expect, it } from 'vitest';
import { classifyReliefGrainDays } from '../../services/sprint100/relief-grain-days';

describe('classifyReliefGrainDays', () => {
  it('flags healthy vs breach states for relief_grain_days', () => {
    expect(classifyReliefGrainDays('rec-1', 105.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyReliefGrainDays('rec-2', 226.0).severity).toBe('BREACH');
  });
});
