package com.civicconnect.govops;

/**
 * Redacts citizen national IDs, phone numbers, and emails prior to public status disclosure.
 */
public final class PiiAuditRedactor {

    public String maskPhone(String rawPhone) {
        if (rawPhone == null) {
            return "";
        }
        String digits = rawPhone.replaceAll("[^0-9]", "");
        if (digits.length() < 4) {
            return "XXXX";
        }
        return "X".repeat(digits.length() - 4) + digits.substring(digits.length() - 4);
    }

    public String maskEmail(String rawEmail) {
        if (rawEmail == null) {
            return "";
        }
        int at = rawEmail.indexOf('@');
        if (at <= 1) {
            return "***";
        }
        return rawEmail.charAt(0) + "***" + rawEmail.substring(at);
    }

    public String redactTextIds(String text) {
        if (text == null) {
            return "";
        }
        return text.replaceAll("\\b(\\d{4})[- ]?(\\d{4})[- ]?(\\d{4})\\b", "XXXX-XXXX-$3");
    }
}
