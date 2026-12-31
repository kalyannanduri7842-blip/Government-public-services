import { describe, expect, it } from 'vitest';
import { checkDbQueryP95MsQuota } from '../../services/sprint100/db-query-p95-ms';

describe('checkDbQueryP95MsQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for db_query_p95_ms', () => {
    expect(checkDbQueryP95MsQuota(77.5, 0).permitted).toBe(true);
    expect(checkDbQueryP95MsQuota(194.5, 1).permitted).toBe(false);
  });
});
