export function isKycDocUnexpired(docExpiryIso: string, submissionIso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(docExpiryIso) || !/^\d{4}-\d{2}-\d{2}$/.test(submissionIso)) return false;
  return docExpiryIso >= submissionIso;
}
