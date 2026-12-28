package com.civicconnect.govops;

import java.util.Map;
import java.util.Set;

/**
 * Enforces legal state transitions for citizen service applications.
 */
public final class ApplicationLifecycleFsm {

    private static final Map<String, Set<String>> TRANSITIONS = Map.of(
        "SUBMITTED", Set.of("UNDER_REVIEW", "CANCELLED"),
        "UNDER_REVIEW", Set.of("DOCUMENTS_REQUIRED", "APPROVED", "REJECTED"),
        "DOCUMENTS_REQUIRED", Set.of("UNDER_REVIEW", "CANCELLED"),
        "APPROVED", Set.of("COMPLETED"),
        "REJECTED", Set.of(),
        "COMPLETED", Set.of(),
        "CANCELLED", Set.of()
    );

    public boolean canTransition(String fromStatus, String toStatus) {
        if (fromStatus == null || toStatus == null) {
            return false;
        }
        Set<String> allowed = TRANSITIONS.get(fromStatus.trim().toUpperCase());
        return allowed != null && allowed.contains(toStatus.trim().toUpperCase());
    }
}
