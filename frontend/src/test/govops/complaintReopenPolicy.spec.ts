import { describe, expect, it } from 'vitest';
import { evaluateComplaintReopen } from '../../services/govops/complaintReopenPolicy';

describe('evaluateComplaintReopen', () => {
  it('allows valid reopen inside 14-day window with explanation', () => {
    const res = evaluateComplaintReopen('RESOLVED', 72, 0, 'Water leakage resumed along North Avenue junction');
    expect(res.allowed).toBe(true);
    expect(res.denialCode).toBe('OK');
  });

  it('denies expired window or insufficient explanation', () => {
    expect(evaluateComplaintReopen('RESOLVED', 400, 0, 'Still leaking at street corner').denialCode).toBe('WINDOW_EXPIRED');
    expect(evaluateComplaintReopen('RESOLVED', 10, 0, 'Broken').denialCode).toBe('REASON_TOO_SHORT');
  });
});
