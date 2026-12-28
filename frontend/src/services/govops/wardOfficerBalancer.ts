export interface OfficerLoad {
  readonly officerId: number;
  readonly wardCode: string;
  readonly active: boolean;
  readonly openCount: number;
  readonly urgentCount: number;
  readonly maxCapacity: number;
}

/**
 * Picks the least-loaded active officer in the target ward under max capacity.
 */
export function selectWardOfficer(pool: readonly OfficerLoad[], targetWard: string): number | null {
  const normalizedWard = targetWard.trim().toLowerCase();
  const candidates = pool
    .filter((o) => o.active && o.wardCode.trim().toLowerCase() === normalizedWard && o.openCount < o.maxCapacity)
    .sort((a, b) => {
      const scoreA = a.openCount * 2 + a.urgentCount * 5;
      const scoreB = b.openCount * 2 + b.urgentCount * 5;
      return scoreA !== scoreB ? scoreA - scoreB : a.officerId - b.officerId;
    });
  return candidates.length > 0 ? candidates[0].officerId : null;
}
