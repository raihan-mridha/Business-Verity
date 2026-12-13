/**
 * Pure 10-criteria automatic scoring & 5-tier rating band logic.
 */

import { CRITERIA } from '/assets/js/data.js';

/**
 * @typedef {'best' | 'good' | 'average' | 'below' | 'poor'} TierKey
 */

/**
 * @typedef {Object} ScoreTier
 * @property {TierKey} key
 * @property {string} label
 * @property {string} pillText
 * @property {string} range
 */

/**
 * @typedef {Object} CriterionAverage
 * @property {string} id
 * @property {string} label
 * @property {number} average
 * @property {ScoreTier} tier
 */

/**
 * @typedef {Object} BusinessBreakdown
 * @property {number} overall
 * @property {ScoreTier} tier
 * @property {CriterionAverage[]} sortedCriteria
 * @property {CriterionAverage} strongest
 * @property {CriterionAverage} weakest
 */

/**
 * Map a 1.0-10.0 numeric score to one of the 5 Business Verity color bands.
 * @param {number} score
 * @returns {ScoreTier}
 */
export function getScoreTier(score) {
  const safeScore = Number.isFinite(score) ? score : 0;

  if (safeScore >= 8.0) {
    return { key: 'best', label: 'Best', pillText: 'Rated Best', range: '8–10' };
  }
  if (safeScore >= 6.0) {
    return { key: 'good', label: 'Good', pillText: 'Rated Good', range: '6–7.9' };
  }
  if (safeScore >= 4.0) {
    return { key: 'average', label: 'Average', pillText: 'Rated Average', range: '4–5.9' };
  }
  if (safeScore >= 2.0) {
    return { key: 'below', label: 'Below Average', pillText: 'Below Avg', range: '2–3.9' };
  }
  return { key: 'poor', label: 'Poor', pillText: 'Rated Poor', range: '1–1.9' };
}

/**
 * Round a numeric score to one decimal place.
 * @param {number} value
 * @returns {number}
 */
export function roundScore(value) {
  return Math.round(value * 10) / 10;
}

/**
 * Format a numeric score with 1 decimal place (e.g., 9.3, 8.0).
 * @param {number} value
 * @returns {string}
 */
export function formatScore(value) {
  return roundScore(value).toFixed(1);
}

/**
 * Compute automatic overall average for one review across its scored 1-10 criteria.
 * Reviewers cannot set or override the overall score manually.
 * @param {Record<string, number>} ratings
 * @returns {number}
 */
export function computeReviewAverage(ratings) {
  const values = CRITERIA
    .map((criterion) => Number(ratings?.[criterion.id]))
    .filter((value) => Number.isFinite(value) && value >= 1 && value <= 10);

  if (values.length === 0) {
    return 0;
  }

  const total = values.reduce((sum, value) => sum + value, 0);
  return roundScore(total / values.length);
}

/**
 * Compute business-wide overall score, strongest/weakest criterion,
 * and all 10 criteria averages sorted highest score first.
 * @param {import('/assets/js/data.js').BusinessReview[]} reviews
 * @returns {BusinessBreakdown}
 */
export function computeBusinessBreakdown(reviews) {
  const safeReviews = Array.isArray(reviews) ? reviews : [];

  const criteriaAverages = CRITERIA.map((criterion) => {
    const scores = safeReviews
      .map((review) => Number(review.ratings?.[criterion.id]))
      .filter((value) => Number.isFinite(value) && value >= 1 && value <= 10);

    const avg = scores.length > 0
      ? roundScore(scores.reduce((sum, value) => sum + value, 0) / scores.length)
      : 0;

    return {
      id: criterion.id,
      label: criterion.label,
      average: avg,
      tier: getScoreTier(avg),
    };
  });

  const sortedCriteria = [...criteriaAverages].sort((a, b) => b.average - a.average);

  const reviewAverages = safeReviews
    .map((review) => computeReviewAverage(review.ratings))
    .filter((value) => value > 0);

  const overall = reviewAverages.length > 0
    ? roundScore(reviewAverages.reduce((sum, value) => sum + value, 0) / reviewAverages.length)
    : 0;

  return {
    overall,
    tier: getScoreTier(overall),
    sortedCriteria,
    strongest: sortedCriteria[0],
    weakest: sortedCriteria[sortedCriteria.length - 1],
  };
}
