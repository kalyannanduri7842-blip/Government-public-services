const ALLOWED_SORTS = new Set(['createdAt', 'referenceNumber', 'status', 'departmentCode']);

export function sanitizeGovRegisterPage(page: number, size: number, sortBy?: string) {
  return {
    page: Math.max(0, Math.trunc(page || 0)),
    size: Math.min(100, Math.max(1, Math.trunc(size || 20))),
    sortBy: sortBy && ALLOWED_SORTS.has(sortBy.trim()) ? sortBy.trim() : 'createdAt',
  };
}
