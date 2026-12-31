export interface OpenDataFreshHInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Keeps open-government transparency portal current.
 */
export function assessOpenDataFreshH(input: OpenDataFreshHInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid open_data_fresh_h input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 1 && measured <= 24,
    headroom: Number((24 - measured).toFixed(2)),
    unit: 'hours' as const,
  };
}
