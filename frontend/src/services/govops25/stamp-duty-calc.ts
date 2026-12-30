export function estimateStampDuty(circleOrSaleValue: number, soleFemaleGrantee: boolean): number {
  if (circleOrSaleValue <= 0) throw new Error('Property value must be positive');
  return Number((circleOrSaleValue * (soleFemaleGrantee ? 0.05 : 0.06)).toFixed(2));
}
