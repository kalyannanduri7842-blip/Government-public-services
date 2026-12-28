import { describe, expect, it } from 'vitest';
import { formatApplicationReference, verifyApplicationReference } from '../../services/govops/referenceChecksum';

describe('application reference Mod-11 codec', () => {
  it('generates and validates reference numbers cleanly', () => {
    const ref = formatApplicationReference(2026, 4219);
    expect(ref.startsWith('CC-2026-004219-')).toBe(true);
    expect(verifyApplicationReference(ref)).toBe(true);
  });

  it('rejects tampered digits and invalid formatting', () => {
    const ref = formatApplicationReference(2026, 1088);
    const altered = `${ref.slice(0, 10)}9${ref.slice(11)}`;
    expect(verifyApplicationReference(altered)).toBe(false);
    expect(verifyApplicationReference('CC-2026-123-0')).toBe(false);
  });
});
