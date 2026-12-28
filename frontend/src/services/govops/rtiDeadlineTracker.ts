export interface RtiDeadlineStatus {
  readonly statutoryLimitDays: number;
  readonly remainingDays: number;
  readonly alertState: 'ON_TRACK' | 'DUE_SOON' | 'OVERDUE';
}

/**
 * Evaluates statutory RTI disposal deadlines (2d urgent, 30d standard, +5d inter-department transfer).
 */
export function evaluateRtiDeadline(
  daysElapsed: number,
  lifeAndLibertyUrgent: boolean,
  crossDeptTransferred: boolean
): RtiDeadlineStatus {
  if (!Number.isInteger(daysElapsed) || daysElapsed < 0) {
    throw new Error('daysElapsed must be a non-negative integer');
  }
  const statutoryLimitDays = lifeAndLibertyUrgent ? 2 : crossDeptTransferred ? 35 : 30;
  const remainingDays = statutoryLimitDays - daysElapsed;
  const alertState: RtiDeadlineStatus['alertState'] =
    remainingDays < 0 ? 'OVERDUE' : remainingDays <= 2 ? 'DUE_SOON' : 'ON_TRACK';
  return { statutoryLimitDays, remainingDays, alertState };
}
