package com.civicconnect.govops;

import java.util.List;

/**
 * Evaluates rolling 1-hour citizen request frequency against configured submission ceilings.
 */
public final class SlidingWindowRateGuard {

    public record RateCheck(boolean allowed, int usedInWindow, int remaining, long retryAfterSeconds) {}

    public RateCheck check(List<Long> timestampsSec, long nowSec, int maxPerHour) {
        if (maxPerHour <= 0) {
            throw new IllegalArgumentException("maxPerHour must be positive");
        }
        long windowStart = nowSec - 3600L;
        long oldestInWindow = Long.MAX_VALUE;
        int count = 0;
        if (timestampsSec != null) {
            for (long ts : timestampsSec) {
                if (ts > windowStart && ts <= nowSec) {
                    count++;
                    if (ts < oldestInWindow) {
                        oldestInWindow = ts;
                    }
                }
            }
        }
        if (count < maxPerHour) {
            return new RateCheck(true, count, maxPerHour - count, 0L);
        }
        long retryAfter = oldestInWindow == Long.MAX_VALUE ? 60L : Math.max(1L, (oldestInWindow + 3600L) - nowSec);
        return new RateCheck(false, count, 0, retryAfter);
    }
}
