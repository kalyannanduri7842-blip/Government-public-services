package com.civicconnect.govops25;

import java.util.Set;

public final class LocaleFallbackResolver {
    private static final Set<String> SUPPORTED = Set.of("en", "hi", "te", "ta", "kn", "mr");

    public String resolveLanguage(String preferredHeader) {
        if (preferredHeader == null || preferredHeader.isBlank()) return "en";
        String base = preferredHeader.trim().toLowerCase().split("[-_,;]")[0];
        return SUPPORTED.contains(base) ? base : "en";
    }
}
