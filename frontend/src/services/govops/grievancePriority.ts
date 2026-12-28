const BASE_WEIGHTS: Record<string, number> = {
  OPEN_MANHOLE: 55,
  WATER_MAIN_BURST: 50,
  POWER_LINE_HAZARD: 55,
  STREETLIGHT_OUT: 30,
  WASTE_OVERFLOW: 35,
  ROAD_POTHOLE: 25,
};

export interface TriageResult {
  readonly score: number;
  readonly priorityTier: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
}

/**
 * Scores civic complaints by hazard severity, school/hospital proximity, and community confirmations.
 */
export function scoreGrievancePriority(hazardType: string, nearSensitiveZone: boolean, citizenUpvotes: number): TriageResult {
  if (!Number.isInteger(citizenUpvotes) || citizenUpvotes < 0) {
    throw new Error('citizenUpvotes must be a non-negative integer');
  }
  const base = BASE_WEIGHTS[hazardType.trim().toUpperCase()] ?? 20;
  const proximityBonus = nearSensitiveZone ? 25 : 0;
  const upvoteBonus = Math.min(20, citizenUpvotes * 2);
  const score = Math.min(100, base + proximityBonus + upvoteBonus);

  const priorityTier: TriageResult['priorityTier'] =
    score >= 80 ? 'CRITICAL' : score >= 60 ? 'HIGH' : score >= 40 ? 'MEDIUM' : 'LOW';
  return { score, priorityTier };
}
