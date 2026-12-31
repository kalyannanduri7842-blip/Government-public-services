package com.civicconnect.sprint100;

/**
 * Protects primary clinic vaccine potency nonstop.
 */
public final class VaccineColdchain {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for VaccineColdchain");
        }
        double pct = 8.0 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 8.0)) * 10000.0) / 100.0;
        String severity = observed > 8.0 ? "BREACH" : (observed < 2.0 ? "BELOW_FLOOR" : (observed >= 6.5 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
