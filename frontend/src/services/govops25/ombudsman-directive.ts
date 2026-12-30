export function assessOmbudsmanDirective(hoursUntilDeadline: number, evidenceUploaded: boolean) {
  if (evidenceUploaded) return 'COMPLIANCE_SUBMITTED';
  if (hoursUntilDeadline < 0) return 'OVERDUE';
  if (hoursUntilDeadline <= 48) return 'CRITICAL_48H';
  return 'IN_PROGRESS';
}
