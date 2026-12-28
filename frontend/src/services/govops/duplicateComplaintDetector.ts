const EARTH_RADIUS_M = 6371000;

/**
 * Checks whether an incoming complaint duplicates an open report of the same category within 150m and 72h.
 */
export function isProbableDuplicateComplaint(
  existingCategory: string,
  incomingCategory: string,
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
  ageHours: number
): boolean {
  if (ageHours < 0 || ageHours > 72) {
    return false;
  }
  if (existingCategory.trim().toLowerCase() !== incomingCategory.trim().toLowerCase()) {
    return false;
  }
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  const meters = EARTH_RADIUS_M * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return meters <= 150;
}
