package com.civicconnect.govops25;

import java.util.Map;
import java.util.Set;

public final class PropertyMutationFsm {
    private static final Map<String, Set<String>> GRAPH = Map.of(
        "PUBLIC_NOTICE", Set.of("NO_OBJECTION_CLEARED", "HEARING_SCHEDULED"),
        "HEARING_SCHEDULED", Set.of("APPROVED", "REJECTED"),
        "NO_OBJECTION_CLEARED", Set.of("APPROVED"),
        "APPROVED", Set.of(),
        "REJECTED", Set.of()
    );

    public boolean canMove(String from, String to) {
        if (from == null || to == null) return false;
        Set<String> allowed = GRAPH.get(from.trim().toUpperCase());
        return allowed != null && allowed.contains(to.trim().toUpperCase());
    }
}
