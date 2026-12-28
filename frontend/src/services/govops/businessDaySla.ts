/**
 * Computes expected completion ISO date (YYYY-MM-DD) skipping weekends and gazetted holidays.
 */
export function addBusinessDaysIso(startIso: string, workingDays: number, holidayIsos: readonly string[] = []): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startIso)) {
    throw new Error('startIso must use YYYY-MM-DD format');
  }
  if (!Number.isInteger(workingDays) || workingDays < 0 || workingDays > 365) {
    throw new Error('workingDays must be between 0 and 365');
  }
  const holidays = new Set(holidayIsos);
  const [y, m, d] = startIso.split('-').map(Number);
  const cursor = new Date(Date.UTC(y, m - 1, d));
  let remaining = workingDays;

  while (remaining > 0) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    const day = cursor.getUTCDay();
    const iso = cursor.toISOString().slice(0, 10);
    if (day !== 0 && day !== 6 && !holidays.has(iso)) {
      remaining -= 1;
    }
  }
  return cursor.toISOString().slice(0, 10);
}
