export function routeVitalEventApproval(daysSinceEvent: number) {
  if (daysSinceEvent < 0) throw new Error('daysSinceEvent cannot be negative');
  if (daysSinceEvent <= 21) return 'STATUTORY_FREE_REGISTRAR';
  if (daysSinceEvent <= 365) return 'DELAYED_REGISTRAR_WITH_FEE';
  return 'MAGISTRATE_ORDER_REQUIRED';
}
