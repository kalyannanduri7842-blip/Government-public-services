export function isTenderEmdCompliant(estimatedTenderValue: number, depositedEmd: number, msmeExempt: boolean): boolean {
  if (estimatedTenderValue <= 0 || depositedEmd < 0) throw new Error('Invalid tender deposit');
  if (msmeExempt) return true;
  return depositedEmd >= estimatedTenderValue * 0.02;
}
