import { describe, expect, it } from 'vitest';
import { checkVectorFoggingDQuota } from '../../services/sprint100/vector-fogging-d';

describe('checkVectorFoggingDQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for vector_fogging_d', () => {
    expect(checkVectorFoggingDQuota(24.5, 0).permitted).toBe(true);
    expect(checkVectorFoggingDQuota(63.1, 1).permitted).toBe(false);
  });
});
