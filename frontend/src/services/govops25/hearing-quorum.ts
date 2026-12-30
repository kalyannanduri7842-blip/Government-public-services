export function hasPublicHearingQuorum(registeredHouseholds: number, citizensPresent: number): boolean {
  if (registeredHouseholds <= 0 || citizensPresent < 0) return false;
  const required = Math.max(20, Math.ceil(registeredHouseholds * 0.1));
  return citizensPresent >= required;
}
