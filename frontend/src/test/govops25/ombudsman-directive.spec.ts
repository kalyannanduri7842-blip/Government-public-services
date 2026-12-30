import { describe, expect, it } from 'vitest';
import { assessOmbudsmanDirective } from '../../services/govops25/ombudsman-directive';

describe('assessOmbudsmanDirective', () => {
  it('flags overdue and 48h critical judicial compliance directives', () => {
    expect(assessOmbudsmanDirective(24, false)).toBe('CRITICAL_48H');
    expect(assessOmbudsmanDirective(-3, true)).toBe('COMPLIANCE_SUBMITTED');
  });
});
