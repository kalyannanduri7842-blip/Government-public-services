export interface BridgeInspectMInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Maintains preventive civic structural safety.
 */
export function assessBridgeInspectM(input: BridgeInspectMInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid bridge_inspect_m input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 1 && measured <= 12,
    headroom: Number((12 - measured).toFixed(2)),
    unit: 'months' as const,
  };
}
