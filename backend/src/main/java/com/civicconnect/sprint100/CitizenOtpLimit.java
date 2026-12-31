package com.civicconnect.sprint100;

/**
 * Protects resident identity endpoints from brute-force.
 */
public final class CitizenOtpLimit {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for CitizenOtpLimit");
        }
        double pct = 5 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 5)) * 10000.0) / 100.0;
        String severity = observed > 5 ? "BREACH" : (observed < 1 ? "BELOW_FLOOR" : (observed >= 4.0 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
