function computeCheckChar(tenDigits: string): string {
  let weightedSum = 0;
  for (let i = 0; i < tenDigits.length; i += 1) {
    weightedSum += Number(tenDigits[i]) * (11 - i);
  }
  const mod = weightedSum % 11;
  return mod === 10 ? 'X' : String(mod);
}

/**
 * Generates a formatted CC-YYYY-XXXXXX-C application reference number.
 */
export function formatApplicationReference(year: number, sequence: number): string {
  if (!Number.isInteger(year) || year < 2000 || year > 2099) {
    throw new Error('Year must be between 2000 and 2099');
  }
  if (!Number.isInteger(sequence) || sequence < 1 || sequence > 999999) {
    throw new Error('Sequence must be between 1 and 999999');
  }
  const yearStr = String(year).padStart(4, '0');
  const seqStr = String(sequence).padStart(6, '0');
  return `CC-${yearStr}-${seqStr}-${computeCheckChar(yearStr + seqStr)}`;
}

/**
 * Validates format and Mod-11 check character of a reference string.
 */
export function verifyApplicationReference(reference: string): boolean {
  const normalized = reference.trim().toUpperCase();
  if (!/^CC-\d{4}-\d{6}-[0-9X]$/.test(normalized)) {
    return false;
  }
  const digits = normalized.slice(3, 7) + normalized.slice(8, 14);
  return computeCheckChar(digits) === normalized[15];
}
