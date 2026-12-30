package com.civicconnect.govops25;

import java.util.List;

public final class SafetyKeywordFlagger {
    private static final List<String> URGENT_TERMS = List.of("gas leak", "electrocut", "live wire", "collapse", "flood");

    public boolean requiresImmediateEscalation(String narrative) {
        if (narrative == null || narrative.isBlank()) return false;
        String lower = narrative.toLowerCase();
        for (String term : URGENT_TERMS) {
            if (lower.contains(term)) return true;
        }
        return false;
    }
}
