import { describe, expect, it } from 'vitest';
import { resolvePortalLocale } from '../../services/govops25/locale-fallback';

describe('resolvePortalLocale', () => {
  it('maps regional tags to supported language bundles with en fallback', () => {
    expect(resolvePortalLocale('te-IN')).toBe('te');
    expect(resolvePortalLocale('fr-FR')).toBe('en');
  });
});
