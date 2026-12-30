import { describe, expect, it } from 'vitest';
import { sanitizeGovRegisterPage } from '../../services/govops25/gov-records-pagination';

describe('sanitizeGovRegisterPage', () => {
  it('clamps out-of-range paging bounds and rejects unpermitted sort keys', () => {
    expect(sanitizeGovRegisterPage(-4, 500, 'passwordHash')).toEqual({ page: 0, size: 100, sortBy: 'createdAt' });
    expect(sanitizeGovRegisterPage(2, 25, 'status')).toEqual({ page: 2, size: 25, sortBy: 'status' });
  });
});
