package com.civicconnect.govops25;

public final class VitalEventApprovalRouter {
    public String determineAuthority(int daysSinceEvent) {
        if (daysSinceEvent < 0) throw new IllegalArgumentException("daysSinceEvent cannot be negative");
        if (daysSinceEvent <= 21) return "STATUTORY_FREE_REGISTRAR";
        if (daysSinceEvent <= 365) return "DELAYED_REGISTRAR_WITH_FEE";
        return "MAGISTRATE_ORDER_REQUIRED";
    }
}
