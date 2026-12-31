import { describe, expect, it } from 'vitest';
import { classifyStreetSweepKm } from '../../services/sprint100/street-sweep-km';

describe('classifyStreetSweepKm', () => {
  it('flags healthy vs breach states for street_sweep_km', () => {
    expect(classifyStreetSweepKm('rec-1', 92.5).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyStreetSweepKm('rec-2', 105.5).severity).toBe('BREACH');
  });
});
