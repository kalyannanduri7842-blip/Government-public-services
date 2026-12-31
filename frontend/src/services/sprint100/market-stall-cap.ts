export interface MarketStallCapInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Prevents overcharging small produce vendors.
 */
export function assessMarketStallCap(input: MarketStallCapInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid market_stall_cap input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 10 && measured <= 500,
    headroom: Number((500 - measured).toFixed(2)),
    unit: 'currency' as const,
  };
}
