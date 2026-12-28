package com.civicconnect.govops;

/**
 * Determines municipal escalation authority level when complaints approach or breach SLA deadlines.
 */
public final class SlaEscalationMatrix {

    public record EscalationDecision(boolean breached, double utilizationPct, String targetAuthority) {}

    public EscalationDecision evaluate(double elapsedHours, double slaHours, int reopenCount) {
        if (elapsedHours < 0 || slaHours <= 0 || reopenCount < 0) {
            throw new IllegalArgumentException("Invalid SLA timing arguments");
        }
        double pct = Math.round((elapsedHours / slaHours) * 10000.0) / 100.0;
        boolean breached = elapsedHours > slaHours;

        String authority;
        if (pct >= 200.0 || reopenCount >= 2) {
            authority = "MUNICIPAL_COMMISSIONER";
        } else if (breached || reopenCount == 1) {
            authority = "DEPARTMENT_HEAD";
        } else if (pct >= 75.0) {
            authority = "WARD_SUPERVISOR";
        } else {
            authority = "NONE";
        }
        return new EscalationDecision(breached, pct, authority);
    }
}
