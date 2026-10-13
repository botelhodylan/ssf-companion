export interface ProportionInterval {
  readonly lower: number;
  readonly upper: number;
}

/** Chance of at least one success across repeated, equivalent attempts. */
export function probabilityAtLeastOne(successProbability: number, attempts: number): number {
  if (!Number.isFinite(successProbability) || successProbability < 0 || successProbability > 1) {
    throw new RangeError("successProbability must be a finite value from 0 through 1.");
  }
  if (!Number.isSafeInteger(attempts) || attempts < 0) {
    throw new RangeError("attempts must be a whole number from 0 through Number.MAX_SAFE_INTEGER.");
  }
  if (attempts === 0 || successProbability === 0) return 0;
  if (successProbability === 1) return 1;
  return Math.max(0, Math.min(1, -Math.expm1(attempts * Math.log1p(-successProbability))));
}

/** Long-run average number of equivalent attempts until one success. */
export function averageAttemptsPerSuccess(successProbability: number): number | undefined {
  if (!Number.isFinite(successProbability) || successProbability < 0 || successProbability > 1) {
    throw new RangeError("successProbability must be a finite value from 0 through 1.");
  }
  return successProbability === 0 ? undefined : 1 / successProbability;
}

/** Wilson score interval for a binomial proportion, returned as fractions from 0 to 1. */
export function wilsonScoreInterval(successes: number, trials: number, z = 1.96): ProportionInterval {
  if (!Number.isInteger(successes) || !Number.isInteger(trials) || trials < 1 || successes < 0 || successes > trials) {
    throw new RangeError("successes and trials must be integers with 0 <= successes <= trials and trials > 0.");
  }
  if (!Number.isFinite(z) || z <= 0) throw new RangeError("z must be a finite positive value.");

  const proportion = successes / trials;
  const zSquared = z * z;
  const denominator = 1 + zSquared / trials;
  const center = (proportion + zSquared / (2 * trials)) / denominator;
  const margin = (z * Math.sqrt((proportion * (1 - proportion) / trials) + (zSquared / (4 * trials * trials)))) / denominator;
  return {
    lower: Math.max(0, center - margin),
    upper: Math.min(1, center + margin),
  };
}
