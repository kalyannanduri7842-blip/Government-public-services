package com.civicconnect.govops;

/**
 * Neutralizes CSV spreadsheet formula injection vectors while preserving RFC-4180 quoting.
 */
public final class CsvFormulaSanitizer {

    public String sanitizeCell(String rawValue) {
        if (rawValue == null) {
            return "\"\"";
        }
        String safe = rawValue;
        if (!safe.isEmpty()) {
            char first = safe.charAt(0);
            if (first == '=' || first == '+' || first == '-' || first == '@' || first == '\t' || first == '\r') {
                safe = "'" + safe;
            }
        }
        String escaped = safe.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }
}
