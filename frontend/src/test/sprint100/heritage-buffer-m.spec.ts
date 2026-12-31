import { describe, expect, it } from 'vitest';
import { assessHeritageBufferM } from '../../services/sprint100/heritage-buffer-m';

describe('assessHeritageBufferM', () => {
  it('verifies heritage_buffer_m compliance inside [100, 5000] meters', () => {
    const ok = assessHeritageBufferM({ entityId: 'civic-01', measured: 2550.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessHeritageBufferM({ entityId: 'civic-02', measured: 6471.0 }).compliant).toBe(false);
  });
});
