import { describe, expect, it } from 'vitest';
import { containsUrgentSafetyKeyword } from '../../services/govops25/safety-keyword-triage';

describe('containsUrgentSafetyKeyword', () => {
  it('detects life-safety phrases inside citizen grievance descriptions', () => {
    expect(containsUrgentSafetyKeyword('Exposed live wire near primary school gate')).toBe(true);
    expect(containsUrgentSafetyKeyword('Bench paint peeling in park')).toBe(false);
  });
});
