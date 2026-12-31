import { describe, expect, it } from 'vitest';
import { classifyWardParityRatio } from '../../services/sprint100/ward-parity-ratio';

describe('classifyWardParityRatio', () => {
  it('flags healthy vs breach states for ward_parity_ratio', () => {
    expect(classifyWardParityRatio('rec-1', 10.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyWardParityRatio('rec-2', 27.0).severity).toBe('BREACH');
  });
});
