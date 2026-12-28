const MAX_WINDOW_HOURS = 14 * 24;
const MAX_REOPENS = 2;

export interface ReopenCheck {
  readonly allowed: boolean;
  readonly denialCode: 'OK' | 'STATUS_NOT_RESOLVED' | 'WINDOW_EXPIRED' | 'MAX_REOPENS_REACHED' | 'REASON_TOO_SHORT';
}

/**
 * Validates whether a citizen can reopen a previously resolved civic grievance.
 */
export function evaluateComplaintReopen(
  currentStatus: string,
  hoursSinceResolved: number,
  priorReopens: number,
  reason: string
): ReopenCheck {
  if (currentStatus.trim().toUpperCase() !== 'RESOLVED') {
    return { allowed: false, denialCode: 'STATUS_NOT_RESOLVED' };
  }
  if (!Number.isFinite(hoursSinceResolved) || hoursSinceResolved < 0 || hoursSinceResolved > MAX_WINDOW_HOURS) {
    return { allowed: false, denialCode: 'WINDOW_EXPIRED' };
  }
  if (priorReopens >= MAX_REOPENS) {
    return { allowed: false, denialCode: 'MAX_REOPENS_REACHED' };
  }
  if (reason.trim().length < 15) {
    return { allowed: false, denialCode: 'REASON_TOO_SHORT' };
  }
  return { allowed: true, denialCode: 'OK' };
}
