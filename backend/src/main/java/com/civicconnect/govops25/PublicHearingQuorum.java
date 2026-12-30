package com.civicconnect.govops25;

public final class PublicHearingQuorum {
    public boolean hasQuorum(int registeredHouseholds, int citizensPresent) {
        if (registeredHouseholds <= 0 || citizensPresent < 0) return false;
        int required = Math.max(20, (int) Math.ceil(registeredHouseholds * 0.10));
        return citizensPresent >= required;
    }
}
