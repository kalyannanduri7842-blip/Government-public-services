const URGENT_TERMS = ['gas leak', 'electrocut', 'live wire', 'collapse', 'flood'];

export function containsUrgentSafetyKeyword(narrative: string): boolean {
  const lower = narrative.toLowerCase();
  return URGENT_TERMS.some((term) => lower.includes(term));
}
