import { describe, expect, it } from "vitest";
import { averageAttemptsPerSuccess, probabilityAtLeastOne, wilsonScoreInterval } from "./statistical-estimates";

describe("repeatable attempt estimates", () => {
  it("calculates cumulative probability and long-run average from a per-attempt chance", () => {
    expect(probabilityAtLeastOne(1 / 11, 3)).toBeCloseTo(0.2486852, 6);
    expect(averageAttemptsPerSuccess(1 / 11)).toBeCloseTo(11, 6);
  });

  it("handles zero and certain success probabilities, including a zero-attempt budget", () => {
    expect(probabilityAtLeastOne(0, 10)).toBe(0);
    expect(probabilityAtLeastOne(0.5, 0)).toBe(0);
    expect(probabilityAtLeastOne(1, 1)).toBe(1);
    expect(averageAttemptsPerSuccess(0)).toBeUndefined();
    expect(averageAttemptsPerSuccess(1)).toBe(1);
  });

  it("rejects invalid probabilities and attempt counts", () => {
    expect(() => probabilityAtLeastOne(-0.1, 2)).toThrow(RangeError);
    expect(() => probabilityAtLeastOne(1.1, 2)).toThrow(RangeError);
    expect(() => probabilityAtLeastOne(0.5, 1.5)).toThrow(RangeError);
    expect(() => probabilityAtLeastOne(0.5, -1)).toThrow(RangeError);
    expect(() => averageAttemptsPerSuccess(Number.NaN)).toThrow(RangeError);
  });
});

describe("Wilson score intervals", () => {
  it("returns a bounded interval around a simulated proportion", () => {
    const interval = wilsonScoreInterval(50, 100);

    expect(interval.lower).toBeCloseTo(0.4038, 3);
    expect(interval.upper).toBeCloseTo(0.5962, 3);
  });

  it("keeps a non-zero upper bound when a simulation observes no successes", () => {
    const interval = wilsonScoreInterval(0, 100);

    expect(interval.lower).toBe(0);
    expect(interval.upper).toBeGreaterThan(0);
    expect(interval.upper).toBeLessThan(0.05);
  });

  it("rejects invalid sample counts", () => {
    expect(() => wilsonScoreInterval(-1, 10)).toThrow(RangeError);
    expect(() => wilsonScoreInterval(11, 10)).toThrow(RangeError);
    expect(() => wilsonScoreInterval(0, 0)).toThrow(RangeError);
  });
});
