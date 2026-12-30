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
const [vercel, routerplus, openkodo] = d.passes;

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
  it("RouterPlus and Vercel cost $5, OpenKodo Lite $4.9 and Malibu Pass $4.99", () => {
    expect(d.passes.map((p) => p.price)).toEqual([5, 5, 4.9, 4.99]);
  });

  it("Malibu Pass costs $4.99 for $125 of peak value", () => {
    const malibu = d.passes.find((p) => p.id === "malibu")!;
    expect(malibu.peakValue).toBe(125);
    expect(malibu.offPeakValue).toBe(62.5);
    expect(malibu.dailyPct).toBe(0.2);
    expect(valueMultiple(malibu)).toBeCloseTo(125 / 4.99, 6);
  });

  it("RouterPlus leads by $25 of peak value", () => {
    expect(gap(routerplus, vercel)).toBe(25);
    expect(routerplus.peakValue).toBeGreaterThan(vercel.peakValue);
  });

  it("value multiples are 25x, 20x and 8.16x at peak rates", () => {
    expect(valueMultiple(routerplus)).toBe(25);
    expect(valueMultiple(vercel)).toBe(20);
    expect(valueMultiple(openkodo)).toBeCloseTo(40 / 4.9, 6);
  });

  it("off-peak values match each pass billing basis", () => {
    expect(offPeakIsHalf(vercel)).toBe(true);
    expect(offPeakIsHalf(routerplus)).toBe(true);
    expect(offPeakIsHalf(openkodo)).toBe(true);
    expect(openkodo.peakValue).toBe(40);
    expect(openkodo.offPeakValue).toBe(40);
  });

  it("5-hour and 7-day caps match each pass", () => {
    expect(fiveHourValue(vercel)).toBe(20);
    expect(fiveHourValue(routerplus)).toBeNull();
    expect(fiveHourValue(openkodo)).toBe(4);
    expect(openkodo.sevenDayPeakValue).toBe(10);
    expect(vercel.fiveHourPct).toBe(0.2);
    expect(routerplus.fiveHourPct).toBeNull();
    expect(openkodo.fiveHourPct).toBe(0.1);
    expect(openkodo.sevenDayPct).toBe(0.25);
  });
});

describe("Pareto frontier", () => {
  it("contains only the four $5 passes", () => {
    const frontier = passFrontier(d);
    expect(frontier).toHaveLength(4);
    expect(frontier.every((p) => p.price <= 5)).toBe(true);
  });

  it("marks OpenKodo Lite and Malibu Pass as non-dominated", () => {
    const frontier = passFrontier(d);
    const byId = Object.fromEntries(frontier.map((p) => [p.id, p]));
    expect(byId.routerplus.multiple).toBe(25);
    expect(byId.vercel.multiple).toBe(20);
    expect(byId.openkodo.multiple).toBeCloseTo(40 / 4.9, 6);
    expect(byId.malibu.multiple).toBeCloseTo(125 / 4.99, 6);
    expect(byId.routerplus.onFrontier).toBe(false);
    expect(byId.vercel.onFrontier).toBe(false);
    expect(byId.openkodo.onFrontier).toBe(true);
    expect(byId.malibu.onFrontier).toBe(true);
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
