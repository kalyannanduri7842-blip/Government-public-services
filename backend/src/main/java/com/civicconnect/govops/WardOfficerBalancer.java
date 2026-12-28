package com.civicconnect.govops;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/**
 * Selects the least-loaded active municipal inspector matching the complaint's ward zone.
 */
public final class WardOfficerBalancer {

    public record OfficerLoad(long officerId, String wardCode, boolean active, int openCount, int urgentCount, int maxCapacity) {
        int weightedScore() {
            return openCount * 2 + urgentCount * 5;
        }
    }

    public Optional<Long> pickAssignee(List<OfficerLoad> pool, String targetWard) {
        if (pool == null || targetWard == null) {
            return Optional.empty();
        }
        return pool.stream()
            .filter(o -> o.active() && o.wardCode().equalsIgnoreCase(targetWard.trim()))
            .filter(o -> o.openCount() < o.maxCapacity())
            .min(Comparator.comparingInt(OfficerLoad::weightedScore).thenComparingLong(OfficerLoad::officerId))
            .map(OfficerLoad::officerId);
    }
}
