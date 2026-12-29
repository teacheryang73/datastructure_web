/**
 * Hint penalty rules from PROJECT_SPEC.md:
 * - 0 hints used: 100% (1.0)
 * - 1 hint revealed: 80% (-20%, 0.8)
 * - 2 hints revealed: 60% (-40%, 0.6)
 */
export function getHintMultiplier(hintsUsed = 0) {
  if (hintsUsed <= 0) return 1.0;
  if (hintsUsed === 1) return 0.8;
  return 0.6;
}

export function getPenaltyPercent(hintsUsed = 0) {
  return Math.round((1 - getHintMultiplier(hintsUsed)) * 100);
}

export function calculateEarnedPoints(basePoints = 0, isCorrect = false, hintsUsed = 0) {
  if (!isCorrect) return 0;
  const raw = basePoints * getHintMultiplier(hintsUsed);
  return Math.round(raw * 10) / 10;
}
