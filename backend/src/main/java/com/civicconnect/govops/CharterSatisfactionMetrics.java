package com.civicconnect.govops;

import java.util.List;

/**
 * Computes Citizen Charter CSAT and Net Promoter Score metrics from 1-to-5 star ratings.
 */
public final class CharterSatisfactionMetrics {

    public record CharterSummary(int sampleSize, double avgRating, int npsScore) {}

    public CharterSummary summarize(List<Integer> starRatings) {
        if (starRatings == null || starRatings.isEmpty()) {
            return new CharterSummary(0, 0.0, 0);
        }
        int sum = 0;
        int promoters = 0;
        int detractors = 0;
        for (int rating : starRatings) {
            if (rating < 1 || rating > 5) {
                throw new IllegalArgumentException("Star rating must be between 1 and 5");
            }
            sum += rating;
            if (rating >= 4) {
                promoters++;
            } else if (rating <= 2) {
                detractors++;
            }
        }
        int n = starRatings.size();
        double avg = Math.round(((double) sum / n) * 100.0) / 100.0;
        int nps = (int) Math.round(((double) (promoters - detractors) / n) * 100.0);
        return new CharterSummary(n, avg, nps);
    }
}
