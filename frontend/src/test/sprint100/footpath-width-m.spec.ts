import { describe, expect, it } from 'vitest';
import { classifyFootpathWidthM } from '../../services/sprint100/footpath-width-m';

describe('classifyFootpathWidthM', () => {
  it('flags healthy vs breach states for footpath_width_m', () => {
    expect(classifyFootpathWidthM('rec-1', 5.9).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyFootpathWidthM('rec-2', 13.46).severity).toBe('BREACH');
  });
});
