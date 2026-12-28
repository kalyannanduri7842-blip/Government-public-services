export interface EscalationDecision {
  readonly breached: boolean;
  readonly utilizationPct: number;
  readonly targetAuthority: 'NONE' | 'WARD_SUPERVISOR' | 'DEPARTMENT_HEAD' | 'MUNICIPAL_COMMISSIONER';
}

/**
 * Computes SLA utilization percentage and identifies escalation authority tier.
 */
export function evaluateSlaEscalation(elapsedHours: number, slaHours: number, reopenCount: number): EscalationDecision {
  if (!Number.isFinite(elapsedHours) || elapsedHours < 0 || !Number.isFinite(slaHours) || slaHours <= 0 || reopenCount < 0) {
    throw new Error('Invalid SLA timing parameters');
  }
  const utilizationPct = Number(((elapsedHours / slaHours) * 100).toFixed(2));
  const breached = elapsedHours > slaHours;

  let targetAuthority: EscalationDecision['targetAuthority'] = 'NONE';
  if (utilizationPct >= 200 || reopenCount >= 2) {
    targetAuthority = 'MUNICIPAL_COMMISSIONER';
  } else if (breached || reopenCount === 1) {
    targetAuthority = 'DEPARTMENT_HEAD';
  } else if (utilizationPct >= 75) {
    targetAuthority = 'WARD_SUPERVISOR';
  }
  return { breached, utilizationPct, targetAuthority };
}
