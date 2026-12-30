package com.civicconnect.govops25;

public final class EmergencyResponseGrader {
    public boolean metResponseTarget(double responseMinutes, boolean urbanZone) {
        if (responseMinutes < 0) throw new IllegalArgumentException("responseMinutes must be non-negative");
        double target = urbanZone ? 8.0 : 18.0;
        return responseMinutes <= target;
    }
}
