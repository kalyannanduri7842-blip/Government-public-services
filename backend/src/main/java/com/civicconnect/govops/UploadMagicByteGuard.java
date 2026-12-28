package com.civicconnect.govops;

/**
 * Verifies attachment magic bytes match permitted government upload formats (PDF, PNG, JPEG).
 */
public final class UploadMagicByteGuard {

    private static final long MAX_PDF_BYTES = 5L * 1024L * 1024L;
    private static final long MAX_IMG_BYTES = 2L * 1024L * 1024L;

    public String detectVerifiedFormat(byte[] header, long fileSizeBytes) {
        if (header == null || fileSizeBytes <= 0) {
            return "REJECTED";
        }
        if (header.length >= 5
            && header[0] == '%' && header[1] == 'P' && header[2] == 'D' && header[3] == 'F' && header[4] == '-') {
            return fileSizeBytes <= MAX_PDF_BYTES ? "PDF" : "REJECTED_TOO_LARGE";
        }
        if (header.length >= 4
            && (header[0] & 0xFF) == 0x89 && header[1] == 'P' && header[2] == 'N' && header[3] == 'G') {
            return fileSizeBytes <= MAX_IMG_BYTES ? "PNG" : "REJECTED_TOO_LARGE";
        }
        if (header.length >= 3
            && (header[0] & 0xFF) == 0xFF && (header[1] & 0xFF) == 0xD8 && (header[2] & 0xFF) == 0xFF) {
            return fileSizeBytes <= MAX_IMG_BYTES ? "JPEG" : "REJECTED_TOO_LARGE";
        }
        return "REJECTED_FORMAT";
    }
}
