export function calculateRationQuotaKg(cardType: 'AAY' | 'PHH', verifiedMembers: number): number {
  if (verifiedMembers <= 0) throw new Error('verifiedMembers must be positive');
  return cardType === 'AAY' ? 35 : verifiedMembers * 5;
}
