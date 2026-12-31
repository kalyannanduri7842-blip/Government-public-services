import { describe, expect, it } from 'vitest';
import { classifyPiiMaskExport } from '../../services/sprint100/pii-mask-export';

describe('classifyPiiMaskExport', () => {
  it('flags healthy vs breach states for pii_mask_export', () => {
    expect(classifyPiiMaskExport('rec-1', 100.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyPiiMaskExport('rec-2', 103.0).severity).toBe('BREACH');
  });
});
