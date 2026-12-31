import { describe, expect, it } from 'vitest';
import { checkLocalMsmeShareQuota } from '../../services/sprint100/local-msme-share';

describe('checkLocalMsmeShareQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for local_msme_share', () => {
    expect(checkLocalMsmeShareQuota(62.5, 0).permitted).toBe(true);
    expect(checkLocalMsmeShareQuota(123.5, 1).permitted).toBe(false);
  });
});
