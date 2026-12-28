import { describe, expect, it } from 'vitest';
import { maskEmailAddress, maskPhoneNumber, redactNationalIdText } from '../../services/govops/piiRedactor';

describe('piiRedactor', () => {
  it('masks citizen phone, email, and 12-digit ID numbers', () => {
    expect(maskPhoneNumber('+91 98765-43210')).toBe('XXXXXXXX3210');
    expect(maskEmailAddress('ananya.rao@civic.gov')).toBe('a***@civic.gov');
    expect(redactNationalIdText('Applicant ID 4512 8890 1234 verified')).toBe('Applicant ID XXXX-XXXX-1234 verified');
  });
});
