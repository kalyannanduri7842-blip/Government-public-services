const SUPPORTED_LOCALES = new Set(['en', 'hi', 'te', 'ta', 'kn', 'mr']);

export function resolvePortalLocale(preferredHeader?: string | null): string {
  if (!preferredHeader || !preferredHeader.trim()) return 'en';
  const base = preferredHeader.trim().toLowerCase().split(/[-_,;]/)[0];
  return SUPPORTED_LOCALES.has(base) ? base : 'en';
}
