import { describe, expect, it } from "vitest";

import data from "../data/deepseek.json";
import {
  exampleCosts,
  fiveHourValue,
  gap,
  monthCost,
  offPeakIsHalf,
  paretoFrontier,
  passFrontier,
  valueMultiple,
} from "./deepseek";
import type { DeepseekData } from "./deepseek";

const d = data as DeepseekData;
const [vercel, routerplus] = d.passes;

describe("peak and off-peak rates", () => {
  it("peak rates are exactly double the off-peak rates", () => {
    expect(d.model.ratesPeak.input).toBe(d.model.ratesOffPeak.input * 2);
    expect(d.model.ratesPeak.cached).toBe(d.model.ratesOffPeak.cached * 2);
    expect(d.model.ratesPeak.output).toBe(d.model.ratesOffPeak.output * 2);
  });

  it("the example month costs $124.80 at peak and $62.40 off-peak", () => {
    expect(exampleCosts(d)).toEqual({ peak: 124.8, offPeak: 62.4 });
  });

  it("monthCost multiplies each volume by its own rate", () => {
    expect(
      monthCost(
        { input: 0.3, cached: 0.006, output: 1.2 },
        { input: 130, cached: 1300, output: 65 },
      ),
    ).toBeCloseTo(124.8, 6);
  });
});

describe("passes", () => {
  it("both passes cost $5", () => {
    expect(d.passes.map((p) => p.price)).toEqual([5, 5]);
  });

  it("RouterPlus leads by $25 of peak value", () => {
    expect(gap(routerplus, vercel)).toBe(25);
    expect(routerplus.peakValue).toBeGreaterThan(vercel.peakValue);
  });

  it("value multiples are 25x and 20x at peak rates", () => {
    expect(valueMultiple(routerplus)).toBe(25);
    expect(valueMultiple(vercel)).toBe(20);
  });

  it("each off-peak value is half its peak value", () => {
    expect(offPeakIsHalf(vercel)).toBe(true);
    expect(offPeakIsHalf(routerplus)).toBe(true);
  });

  it("Vercel caps a 5-hour window at $20 peak value; RouterPlus has no cap", () => {
    expect(fiveHourValue(vercel)).toBe(20);
    expect(fiveHourValue(routerplus)).toBeNull();
    expect(vercel.fiveHourPct).toBe(0.2);
    expect(routerplus.fiveHourPct).toBeNull();
  });

  it("the larger tiers are ordered by peak value per dollar", () => {
    const perDollar = d.tiers.map((t) => t.peakValue / t.price).sort((a, b) => b - a);
    expect(perDollar[0]).toBeGreaterThan(perDollar[1]);
  });
});

describe("Pareto frontier", () => {
  it("marks RouterPlus $5 and the RouterPlus tiers as non-dominated", () => {
    const frontier = passFrontier(d);
    const byId = Object.fromEntries(frontier.map((p) => [p.id, p]));
    expect(byId.routerplus.multiple).toBe(25);
    expect(byId.vercel.multiple).toBe(20);
    expect(byId.routerplus.onFrontier).toBe(true);
    expect(byId.vercel.onFrontier).toBe(false);
    expect(byId["tier-0"].onFrontier).toBe(false);
    expect(byId["tier-1"].onFrontier).toBe(true);
    expect(byId["tier-2"].onFrontier).toBe(true);
  });

  it("Vercel $5 is dominated by RouterPlus $5: same price, more value per dollar", () => {
    const [dominated, dominator] = paretoFrontier([
      { id: "v", label: "V", vendor: "Vercel", price: 5, peakValue: 100 },
      { id: "r", label: "R", vendor: "RouterPlus", price: 5, peakValue: 125 },
    ]);
    expect(dominated.onFrontier).toBe(false);
    expect(dominator.onFrontier).toBe(true);
  });

  it("a cheaper but lower-value option stays on the frontier", () => {
    const [small, large] = paretoFrontier([
      { id: "small", label: "Small", vendor: "A", price: 5, peakValue: 125 },
      { id: "large", label: "Large", vendor: "A", price: 10, peakValue: 260 },
    ]);
    expect(small.onFrontier).toBe(true);
    expect(large.onFrontier).toBe(true);
  });

  it("identical points do not dominate each other", () => {
    const points = paretoFrontier([
      { id: "a", label: "A", vendor: "A", price: 5, peakValue: 125 },
      { id: "b", label: "B", vendor: "B", price: 5, peakValue: 125 },
    ]);
    expect(points.every((p) => p.onFrontier)).toBe(true);
  });
});
