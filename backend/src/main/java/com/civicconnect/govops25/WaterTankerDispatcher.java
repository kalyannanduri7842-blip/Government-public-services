package com.civicconnect.govops25;

public final class WaterTankerDispatcher {
    public int urgencyScore(int dryDays, int householdsAffected, boolean clinicOrSchool) {
        if (dryDays < 0 || householdsAffected < 0) throw new IllegalArgumentException("Invalid tanker request args");
        int base = Math.min(40, dryDays * 10) + Math.min(35, householdsAffected / 10);
        return Math.min(100, base + (clinicOrSchool ? 25 : 0));
    }
}
