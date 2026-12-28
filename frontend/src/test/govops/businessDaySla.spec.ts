import { describe, expect, it } from 'vitest';
import { addBusinessDaysIso } from '../../services/govops/businessDaySla';

describe('addBusinessDaysIso', () => {
  it('skips weekends and listed gazetted holidays', () => {
    // 2026-01-23 is Friday; Sat 24, Sun 25, Republic Day Mon 26 skipped -> 2 working days = Wed 28
    const due = addBusinessDaysIso('2026-01-23', 2, ['2026-01-26']);
    expect(due).toBe('2026-01-28');
  });

  it('returns the start date when workingDays is zero', () => {
    expect(addBusinessDaysIso('2026-05-04', 0)).toBe('2026-05-04');
  });
});
