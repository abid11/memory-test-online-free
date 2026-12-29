import { MemoryMode } from '../types/memory';

/**
 * Standard normal cumulative distribution function approximation (Abramowitz & Stegun).
 * Used to convert raw score / span into a smooth illustrative percentile estimate
 * grounded in typical adult cognitive test distributions.
 */
function normalCdf(x: number, mean: number, stdDev: number): number {
  const z = (x - mean) / (stdDev * Math.SQRT2);
  const t = 1 / (1 + 0.3275911 * Math.abs(z));
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const erf = 1 - (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t) * Math.exp(-z * z);
  const signedErf = z >= 0 ? erf : -erf;
  return 0.5 * (1 + signedErf);
}

export function estimatePercentile(mode: MemoryMode | 'daily', value: number): number {
  let cdf = 0.5;
  switch (mode) {
    case 'number':
      // Average forward digit span ~7.0 digits (SD ~1.9)
      cdf = normalCdf(value, 7.0, 1.9);
      break;
    case 'sequence':
      // Average spatial sequence span ~7.0 steps (SD ~2.1)
      cdf = normalCdf(value, 7.0, 2.1);
      break;
    case 'word':
      // Average recognition run ~34 words (SD ~18)
      cdf = normalCdf(value, 34, 18);
      break;
    case 'visual':
      // Average visual pattern level ~8.0 (SD ~2.6)
      cdf = normalCdf(value, 8.0, 2.6);
      break;
    case 'cards':
      // Score-based estimate for matching pairs gauntlet (avg ~1400, SD ~750)
      cdf = normalCdf(value, 1400, 750);
      break;
    case 'daily':
      // Combined 3-stage daily challenge score (avg ~2100, SD ~850)
      cdf = normalCdf(value, 2100, 850);
      break;
  }
  return Math.max(1, Math.min(99, Math.round(cdf * 100)));
}

export function getPercentileTier(percentile: number): string {
  if (percentile >= 90) return 'Exceptional';
  if (percentile >= 75) return 'Above Average';
  if (percentile >= 40) return 'Solid Baseline';
  if (percentile >= 20) return 'Developing';
  return 'Warming Up';
}
