package com.civicconnect.govops25;

public final class RationQuotaCalculator {
    public int entitlementKg(String cardType, int verifiedMembers) {
        if (verifiedMembers <= 0 || cardType == null) throw new IllegalArgumentException("Invalid ration card data");
        String norm = cardType.trim().toUpperCase();
        if ("AAY".equals(norm)) return 35;
        if ("PHH".equals(norm)) return verifiedMembers * 5;
        throw new IllegalArgumentException("Unknown ration card category");
    }
}
