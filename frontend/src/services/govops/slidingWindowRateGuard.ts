export interface RateCheckResult {
  readonly allowed: boolean;
  readonly usedInWindow: number;
  readonly remaining: number;
  readonly retryAfterSeconds: number;
}

/**
 * Evaluates a citizen's recent submission timestamps against a 1-hour sliding limit.
 */
export function evaluateSubmissionRate(timestampsSec: readonly number[], nowSec: number, maxPerHour: number): RateCheckResult {
  if (maxPerHour <= 0) {
    throw new Error('maxPerHour must be positive');
  }
  const windowStart = nowSec - 3600;
  const recent = timestampsSec.filter((t) => t > windowStart && t <= nowSec);
  if (recent.length < maxPerHour) {
    return {
      allowed: true,
      usedInWindow: recent.length,
      remaining: maxPerHour - recent.length,
      retryAfterSeconds: 0,
    };
  }
  const oldest = Math.min(...recent);
  return {
    allowed: false,
    usedInWindow: recent.length,
    remaining: 0,
    retryAfterSeconds: Math.max(1, oldest + 3600 - nowSec),
  };
}
