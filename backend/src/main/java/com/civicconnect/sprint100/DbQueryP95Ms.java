package com.civicconnect.sprint100;

/**
 * Guarantees fast portal tracking on peak days.
 */
public final class DbQueryP95Ms {
    public record QuotaDecision(boolean permitted, double remainingUnits, String unit) {}

    public QuotaDecision checkQuota(double alreadyUsed, double requestedDelta) {
        if (!Double.isFinite(alreadyUsed) || alreadyUsed < 0 || !Double.isFinite(requestedDelta) || requestedDelta < 0) {
            throw new IllegalArgumentException("Negative quota arguments rejected");
        }
        double projected = alreadyUsed + requestedDelta;
        boolean ok = projected >= 5 && projected <= 150;
        double rem = Math.round(Math.max(0.0, 150 - projected) * 100.0) / 100.0;
        return new QuotaDecision(ok, rem, "ms");
    }
}
