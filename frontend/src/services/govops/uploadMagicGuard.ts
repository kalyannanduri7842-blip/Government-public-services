const MAX_PDF_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export type DetectedFormat = 'PDF' | 'PNG' | 'JPEG' | 'REJECTED_TOO_LARGE' | 'REJECTED_FORMAT';

/**
 * Detects file signature from leading magic bytes and validates per-format byte ceiling.
 */
export function inspectAttachmentHeader(bytes: readonly number[], fileSizeBytes: number): DetectedFormat {
  if (fileSizeBytes <= 0) {
    return 'REJECTED_FORMAT';
  }
  if (bytes.length >= 5 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d) {
    return fileSizeBytes <= MAX_PDF_BYTES ? 'PDF' : 'REJECTED_TOO_LARGE';
  }
  if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return fileSizeBytes <= MAX_IMAGE_BYTES ? 'PNG' : 'REJECTED_TOO_LARGE';
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return fileSizeBytes <= MAX_IMAGE_BYTES ? 'JPEG' : 'REJECTED_TOO_LARGE';
  }
  return 'REJECTED_FORMAT';
}
