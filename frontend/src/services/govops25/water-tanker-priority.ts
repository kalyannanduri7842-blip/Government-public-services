export function scoreWaterTankerUrgency(dryDays: number, householdsAffected: number, clinicOrSchool: boolean): number {
  if (dryDays < 0 || householdsAffected < 0) throw new Error('Invalid tanker request inputs');
  const base = Math.min(40, dryDays * 10) + Math.min(35, Math.floor(householdsAffected / 10));
  return Math.min(100, base + (clinicOrSchool ? 25 : 0));
}
