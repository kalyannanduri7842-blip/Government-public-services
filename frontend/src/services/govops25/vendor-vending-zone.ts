export function canIssueVendingPermit(zoneCategory: string, distToSensitiveBuildingM: number): boolean {
  if (distToSensitiveBuildingM < 0 || zoneCategory.trim().toUpperCase() === 'NO_VENDING') return false;
  return distToSensitiveBuildingM >= 50;
}
