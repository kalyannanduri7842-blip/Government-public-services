package com.civicconnect.govops;

/**
 * Tracks statutory Right-to-Information disposal countdowns for Public Information Officers.
 */
public final class RtiDeadlineTracker {

    public record RtiStatus(int statutoryLimitDays, int remainingDays, String alertState) {}

    public RtiStatus evaluate(int daysElapsed, boolean lifeAndLibertyUrgent, boolean crossDeptTransferred) {
        if (daysElapsed < 0) {
            throw new IllegalArgumentException("daysElapsed cannot be negative");
        }
        int limit = lifeAndLibertyUrgent ? 2 : (crossDeptTransferred ? 35 : 30);
        int remaining = limit - daysElapsed;
        String state = remaining < 0 ? "OVERDUE" : (remaining <= 2 ? "DUE_SOON" : "ON_TRACK");
        return new RtiStatus(limit, remaining, state);
    }
}
