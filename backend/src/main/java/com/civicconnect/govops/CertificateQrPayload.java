package com.civicconnect.govops;

/**
 * Encodes and validates PII-free certificate QR verification payloads.
 */
public final class CertificateQrPayload {

    public record ParsedQr(boolean valid, String certificateId, String issuedIso, String digestPrefix) {}

    public String encode(String certificateId, String issuedIso, String digestHex) {
        if (certificateId == null || !certificateId.matches("^CERT-[A-Z0-9-]{4,24}$")) {
            throw new IllegalArgumentException("Invalid certificateId");
        }
        if (issuedIso == null || !issuedIso.matches("^\\d{4}-\\d{2}-\\d{2}$")) {
            throw new IllegalArgumentException("Invalid issuedIso date");
        }
        if (digestHex == null || !digestHex.matches("^[a-fA-F0-9]{12,64}$")) {
            throw new IllegalArgumentException("Invalid SHA digest hex");
        }
        return "CCV1|" + certificateId + "|" + issuedIso + "|" + digestHex.substring(0, 12).toLowerCase();
    }

    public ParsedQr parse(String payload) {
        if (payload == null) {
            return new ParsedQr(false, "", "", "");
        }
        String[] parts = payload.trim().split("\\|");
        if (parts.length != 4 || !"CCV1".equals(parts[0])) {
            return new ParsedQr(false, "", "", "");
        }
        if (!parts[1].matches("^CERT-[A-Z0-9-]{4,24}$")
            || !parts[2].matches("^\\d{4}-\\d{2}-\\d{2}$")
            || !parts[3].matches("^[a-f0-9]{12}$")) {
            return new ParsedQr(false, "", "", "");
        }
        return new ParsedQr(true, parts[1], parts[2], parts[3]);
    }
}
