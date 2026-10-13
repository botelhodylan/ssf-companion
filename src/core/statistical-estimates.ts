export interface ProportionInterval {
  readonly lower: number;
  readonly upper: number;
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
