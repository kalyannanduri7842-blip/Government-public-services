import { describe, expect, it } from 'vitest';
import { classifyCitizenOtpLimit } from '../../services/sprint100/citizen-otp-limit';

describe('classifyCitizenOtpLimit', () => {
  it('flags healthy vs breach states for citizen_otp_limit', () => {
    expect(classifyCitizenOtpLimit('rec-1', 3.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyCitizenOtpLimit('rec-2', 8.0).severity).toBe('BREACH');
  });
});
