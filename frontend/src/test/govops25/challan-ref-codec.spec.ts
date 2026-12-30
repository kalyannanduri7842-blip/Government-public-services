import { describe, expect, it } from 'vitest';
import { formatChallanCode, verifyChallanCode } from '../../services/govops25/challan-ref-codec';

describe('challan reference codec', () => {
  it('generates and checks treasury challan identifiers', () => {
    const code = formatChallanCode(2026, 9912);
    expect(verifyChallanCode(code)).toBe(true);
    expect(verifyChallanCode('CH-2026-009919-0')).toBe(false);
  });
});
