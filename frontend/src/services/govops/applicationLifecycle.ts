const TRANSITIONS: Record<string, readonly string[]> = {
  SUBMITTED: ['UNDER_REVIEW', 'CANCELLED'],
  UNDER_REVIEW: ['DOCUMENTS_REQUIRED', 'APPROVED', 'REJECTED'],
  DOCUMENTS_REQUIRED: ['UNDER_REVIEW', 'CANCELLED'],
  APPROVED: ['COMPLETED'],
  REJECTED: [],
  COMPLETED: [],
  CANCELLED: [],
};

/**
 * Checks whether an application status transition is permitted by administrative workflow rules.
 */
export function canTransitionApplicationStatus(fromStatus: string, toStatus: string): boolean {
  const allowed = TRANSITIONS[fromStatus.trim().toUpperCase()] ?? [];
  return allowed.includes(toStatus.trim().toUpperCase());
}
