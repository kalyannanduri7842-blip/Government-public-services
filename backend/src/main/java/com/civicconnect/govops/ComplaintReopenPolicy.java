package com.civicconnect.govops;

/**
 * Governs citizen complaint reopen eligibility after officer resolution.
 */
public final class ComplaintReopenPolicy {

    private static final double MAX_WINDOW_HOURS = 14.0 * 24.0;
    private static final int MAX_REOPENS = 2;

    public record ReopenCheck(boolean allowed, String denialCode) {}

    public ReopenCheck evaluate(String currentStatus, double hoursSinceResolved, int priorReopens, String reason) {
        if (!"RESOLVED".equalsIgnoreCase(currentStatus == null ? "" : currentStatus.trim())) {
            return new ReopenCheck(false, "STATUS_NOT_RESOLVED");
        }
        if (hoursSinceResolved < 0 || hoursSinceResolved > MAX_WINDOW_HOURS) {
            return new ReopenCheck(false, "WINDOW_EXPIRED");
        }
        if (priorReopens >= MAX_REOPENS) {
            return new ReopenCheck(false, "MAX_REOPENS_REACHED");
        }
        if (reason == null || reason.trim().length() < 15) {
            return new ReopenCheck(false, "REASON_TOO_SHORT");
        }
        return new ReopenCheck(true, "OK");
    }
}
