import { describe, expect, it } from "vitest";
import { wilsonScoreInterval } from "./statistical-estimates";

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
