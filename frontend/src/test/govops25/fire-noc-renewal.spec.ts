import { describe, expect, it } from 'vitest';
import { checkFireNocValidity } from '../../services/govops25/fire-noc-renewal';

describe('checkFireNocValidity', () => {
  it('tracks renewal notice and post-expiry grace windows', () => {
    expect(checkFireNocValidity(25)).toBe('RENEWAL_DUE');
    expect(checkFireNocValidity(-45)).toBe('EXPIRED_CLOSURE_NOTICE');
  });
});
