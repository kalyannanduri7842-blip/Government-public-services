package com.civicconnect.govops25;

public final class StreetVendorZoneRule {
    public boolean canIssueStallPermit(String zoneCategory, double distToSchoolOrHospitalM) {
        if (zoneCategory == null || distToSchoolOrHospitalM < 0) return false;
        if ("NO_VENDING".equalsIgnoreCase(zoneCategory.trim())) return false;
        return distToSchoolOrHospitalM >= 50.0;
    }
}
