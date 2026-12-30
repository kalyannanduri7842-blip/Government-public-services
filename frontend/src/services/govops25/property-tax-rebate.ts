export function calculatePropertyTax(plinthAreaSqft: number, zoneRatePerSqft: number, earlyPayment: boolean, greenCompliant: boolean): number {
  if (plinthAreaSqft <= 0 || zoneRatePerSqft < 0) throw new Error('Invalid property assessment args');
  const gross = plinthAreaSqft * zoneRatePerSqft;
  const rebatePct = (earlyPayment ? 5 : 0) + (greenCompliant ? 10 : 0);
  return Number((gross * (1 - rebatePct / 100)).toFixed(2));
}
