const GRAPH: Record<string, readonly string[]> = {
  PUBLIC_NOTICE: ['NO_OBJECTION_CLEARED', 'HEARING_SCHEDULED'],
  HEARING_SCHEDULED: ['APPROVED', 'REJECTED'],
  NO_OBJECTION_CLEARED: ['APPROVED'],
  APPROVED: [],
  REJECTED: [],
};

export function canTransitionMutationState(from: string, to: string): boolean {
  return (GRAPH[from.trim().toUpperCase()] ?? []).includes(to.trim().toUpperCase());
}
