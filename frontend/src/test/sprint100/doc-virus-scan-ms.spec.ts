import { describe, expect, it } from 'vitest';
import { checkDocVirusScanMsQuota } from '../../services/sprint100/doc-virus-scan-ms';

describe('checkDocVirusScanMsQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for doc_virus_scan_ms', () => {
    expect(checkDocVirusScanMsQuota(305.0, 0).permitted).toBe(true);
    expect(checkDocVirusScanMsQuota(778.0, 1).permitted).toBe(false);
  });
});
