package com.civicconnect.govops25;

public final class AccessibilityComplianceAuditor {
    public boolean isFullyAccessible(double rampSlopePct, boolean tactileSignage, boolean groundFloorAccess) {
        if (rampSlopePct < 0) return false;
        return rampSlopePct <= 8.3 && tactileSignage && groundFloorAccess;
    }
}
