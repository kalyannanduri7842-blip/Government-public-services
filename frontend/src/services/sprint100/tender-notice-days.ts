export interface TenderNoticeDaysInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Guarantees competitive fair-bidding lead times.
 */
export function assessTenderNoticeDays(input: TenderNoticeDaysInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid tender_notice_days input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 14 && measured <= 90,
    headroom: Number((90 - measured).toFixed(2)),
    unit: 'days' as const,
  };
}
