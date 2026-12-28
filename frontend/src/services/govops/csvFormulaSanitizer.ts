const FORMULA_TRIGGERS = new Set(['=', '+', '-', '@', '\t', '\r']);

/**
 * Escapes RFC-4180 CSV cells and neutralizes leading spreadsheet formula characters.
 */
export function sanitizeCsvCell(rawValue: string | null | undefined): string {
  if (rawValue == null) {
    return '""';
  }
  let safe = String(rawValue);
  if (safe.length > 0 && FORMULA_TRIGGERS.has(safe[0])) {
    safe = `'${safe}`;
  }
  return `"${safe.replace(/"/g, '""')}"`;
}
