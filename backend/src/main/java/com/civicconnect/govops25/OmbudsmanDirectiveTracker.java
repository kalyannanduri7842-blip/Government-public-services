package com.civicconnect.govops25;

public final class OmbudsmanDirectiveTracker {
    public String assessStatus(int hoursUntilDeadline, boolean evidenceUploaded) {
        if (evidenceUploaded) return "COMPLIANCE_SUBMITTED";
        if (hoursUntilDeadline < 0) return "OVERDUE";
        if (hoursUntilDeadline <= 48) return "CRITICAL_48H";
        return "IN_PROGRESS";
    }
}
