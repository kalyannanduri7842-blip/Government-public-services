export function isCenterFullyAccessible(rampSlopePct: number, tactileSignage: boolean, groundFloorAccess: boolean): boolean {
  if (rampSlopePct < 0) return false;
  return rampSlopePct <= 8.3 && tactileSignage && groundFloorAccess;
}
