export function estimateAsphaltMetricTons(lengthM: number, widthM: number, depthCm: number): number {
  if (lengthM <= 0 || widthM <= 0 || depthCm <= 0) throw new Error('Invalid pothole dimensions');
  return Number((lengthM * widthM * (depthCm / 100) * 2.4).toFixed(3));
}
