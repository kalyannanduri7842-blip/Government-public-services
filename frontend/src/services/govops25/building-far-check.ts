export function verifyBuildingFar(totalFloorSqm: number, plotSqm: number, maxZoneFar: number, frontSetbackM: number, minSetbackM: number) {
  if (plotSqm <= 0 || totalFloorSqm < 0 || maxZoneFar <= 0 || frontSetbackM < 0 || minSetbackM < 0) {
    throw new Error('Invalid permit measurements');
  }
  const computedFar = Number((totalFloorSqm / plotSqm).toFixed(2));
  return { computedFar, compliant: computedFar <= maxZoneFar && frontSetbackM >= minSetbackM };
}
