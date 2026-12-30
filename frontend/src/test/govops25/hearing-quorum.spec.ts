import { describe, expect, it } from 'vitest';
import { hasPublicHearingQuorum } from '../../services/govops25/hearing-quorum';

describe('hasPublicHearingQuorum', () => {
  it('requires max(20, 10% households) citizen turnout for valid resolutions', () => {
    expect(hasPublicHearingQuorum(150, 20)).toBe(true);
    expect(hasPublicHearingQuorum(500, 40)).toBe(false);
  });
});
