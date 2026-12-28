package com.civicconnect.govops;

import java.util.Map;

/**
 * Scores civic complaints on a 0-100 triage scale to guide municipal field dispatch.
 */
public final class GrievancePriorityScorer {

    private static final Map<String, Integer> BASE_WEIGHTS = Map.of(
        "OPEN_MANHOLE", 55,
        "WATER_MAIN_BURST", 50,
        "POWER_LINE_HAZARD", 55,
        "STREETLIGHT_OUT", 30,
        "WASTE_OVERFLOW", 35,
        "ROAD_POTHOLE", 25
    );

    public record TriageResult(int score, String priorityTier) {}

    public TriageResult score(String hazardType, boolean nearSensitiveZone, int citizenUpvotes) {
        if (citizenUpvotes < 0) {
            throw new IllegalArgumentException("citizenUpvotes cannot be negative");
        }
        String key = hazardType == null ? "" : hazardType.trim().toUpperCase();
        int base = BASE_WEIGHTS.getOrDefault(key, 20);
        int proximityBonus = nearSensitiveZone ? 25 : 0;
        int upvoteBonus = Math.min(20, citizenUpvotes * 2);
        int total = Math.min(100, base + proximityBonus + upvoteBonus);

        String tier = total >= 80 ? "CRITICAL" : total >= 60 ? "HIGH" : total >= 40 ? "MEDIUM" : "LOW";
        return new TriageResult(total, tier);
    }
}
