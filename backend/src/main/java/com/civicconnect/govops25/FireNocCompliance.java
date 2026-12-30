package com.civicconnect.govops25;

public final class FireNocCompliance {
    public String checkValidity(int daysRemaining) {
        if (daysRemaining < -30) return "EXPIRED_CLOSURE_NOTICE";
        if (daysRemaining < 0) return "EXPIRED_GRACE";
        if (daysRemaining <= 30) return "RENEWAL_DUE";
        return "ACTIVE";
    }
}
