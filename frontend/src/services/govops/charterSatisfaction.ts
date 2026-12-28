export interface CharterSummary {
  readonly sampleSize: number;
  readonly avgRating: number;
  readonly npsScore: number;
}

/**
 * Computes department CSAT average and Net Promoter Score from 1..5 citizen ratings.
 */
export function summarizeCharterRatings(ratings: readonly number[]): CharterSummary {
  if (ratings.length === 0) {
    return { sampleSize: 0, avgRating: 0, npsScore: 0 };
  }
  let sum = 0;
  let promoters = 0;
  let detractors = 0;
  for (const r of ratings) {
    if (!Number.isInteger(r) || r < 1 || r > 5) {
      throw new Error('Each rating must be an integer between 1 and 5');
    }
    sum += r;
    if (r >= 4) promoters += 1;
    else if (r <= 2) detractors += 1;
  }
  const n = ratings.length;
  return {
    sampleSize: n,
    avgRating: Number((sum / n).toFixed(2)),
    npsScore: Math.round(((promoters - detractors) / n) * 100),
  };
}
