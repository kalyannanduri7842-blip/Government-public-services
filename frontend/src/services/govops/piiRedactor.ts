/**
 * Masks citizen phone numbers keeping only trailing 4 digits.
 */
export function maskPhoneNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/[^0-9]/g, '');
  if (digits.length < 4) {
    return 'XXXX';
  }
  return `${'X'.repeat(digits.length - 4)}${digits.slice(-4)}`;
}

/**
 * Redacts email local part while preserving domain context.
 */
export function maskEmailAddress(rawEmail: string): string {
  const trimmed = rawEmail.trim();
  const at = trimmed.indexOf('@');
  if (at <= 1) {
    return '***';
  }
  return `${trimmed[0]}***${trimmed.slice(at)}`;
}

/**
 * Redacts 12-digit national citizen ID blocks inside narrative remarks.
 */
export function redactNationalIdText(text: string): string {
  return text.replace(/\b\d{4}[- ]?\d{4}[- ]?(\d{4})\b/g, 'XXXX-XXXX-$1');
}
