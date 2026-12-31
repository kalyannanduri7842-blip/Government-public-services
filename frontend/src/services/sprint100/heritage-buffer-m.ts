export interface HeritageBufferMInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Gates excavation & tall-building permit clearances.
 */
export function assessHeritageBufferM(input: HeritageBufferMInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid heritage_buffer_m input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 100 && measured <= 5000,
    headroom: Number((5000 - measured).toFixed(2)),
    unit: 'meters' as const,
  };
}
