package com.civicconnect.govops25;

import java.util.Set;

public final class PublicRegisterQueryGuard {
    private static final Set<String> ALLOWED = Set.of("createdAt", "referenceNumber", "status", "departmentCode");
    public record PageRequest(int page, int size, String sortBy) {}

    public PageRequest sanitize(int page, int size, String sortBy) {
        String safeSort = sortBy != null && ALLOWED.contains(sortBy.trim()) ? sortBy.trim() : "createdAt";
        return new PageRequest(Math.max(0, page), Math.min(100, Math.max(1, size)), safeSort);
    }
}
