import { describe, expect, it } from 'vitest';
import { sanitizeCsvCell } from '../../services/govops/csvFormulaSanitizer';

describe('sanitizeCsvCell', () => {
  it('neutralizes formula prefixes and escapes embedded quotes cleanly', () => {
    expect(sanitizeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(sanitizeCsvCell('+44-1234')).toBe('"\'+44-1234"');
    expect(sanitizeCsvCell('Ward "Central"')).toBe('"Ward ""Central"""');
  });
});
