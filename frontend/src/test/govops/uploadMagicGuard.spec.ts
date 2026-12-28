import { describe, expect, it } from 'vitest';
import { inspectAttachmentHeader } from '../../services/govops/uploadMagicGuard';

describe('inspectAttachmentHeader', () => {
  it('accepts valid PDF and PNG headers inside quota', () => {
    expect(inspectAttachmentHeader([0x25, 0x50, 0x44, 0x46, 0x2d], 1024 * 500)).toBe('PDF');
    expect(inspectAttachmentHeader([0x89, 0x50, 0x4e, 0x47], 1024 * 250)).toBe('PNG');
  });

  it('rejects MZ executables masquerading as documents and oversized images', () => {
    expect(inspectAttachmentHeader([0x4d, 0x5a, 0x90, 0x00], 5000)).toBe('REJECTED_FORMAT');
    expect(inspectAttachmentHeader([0xff, 0xd8, 0xff, 0xe0], 4 * 1024 * 1024)).toBe('REJECTED_TOO_LARGE');
  });
});
