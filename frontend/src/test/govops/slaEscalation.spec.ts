import { describe, expect, it } from 'vitest';
import { evaluateSlaEscalation } from '../../services/govops/slaEscalation';

describe('evaluateSlaEscalation', () => {
  it('routes early warning at 75% SLA and Commissioner at 200%+', () => {
    expect(evaluateSlaEscalation(19, 24, 0).targetAuthority).toBe('WARD_SUPERVISOR');
    const severe = evaluateSlaEscalation(50, 24, 0);
    expect(severe.breached).toBe(true);
    expect(severe.targetAuthority).toBe('MUNICIPAL_COMMISSIONER');
  });

  it('escalates repeated reopenings immediately', () => {
    expect(evaluateSlaEscalation(4, 48, 1).targetAuthority).toBe('DEPARTMENT_HEAD');
    expect(evaluateSlaEscalation(4, 48, 2).targetAuthority).toBe('MUNICIPAL_COMMISSIONER');
  });
});
