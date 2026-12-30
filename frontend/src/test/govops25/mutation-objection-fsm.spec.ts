import { describe, expect, it } from 'vitest';
import { canTransitionMutationState } from '../../services/govops25/mutation-objection-fsm';

describe('canTransitionMutationState', () => {
  it('blocks skipping public notice objection window cleanly', () => {
    expect(canTransitionMutationState('PUBLIC_NOTICE', 'APPROVED')).toBe(false);
    expect(canTransitionMutationState('NO_OBJECTION_CLEARED', 'APPROVED')).toBe(true);
  });
});
