import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import data from "../data/deepseek.json";
import type { DeepseekData } from "./deepseek";
import {
  checkedLabel,
  parseRouterPlusDocs,
  parseVendorDocs,
  parseVercelDocs,
  peakState,
  usdLabel,
} from "./vendor";

const fixture = (name: string) => readFileSync(join(process.cwd(), "vendor", name), "utf8");
const vercelMd = fixture("vercel-token-pass.md");
const passMd = fixture("routerplus-pass.md");
const vsMd = fixture("routerplus-vs-vercel.md");
const baked = data as DeepseekData;

describe("parseVercelDocs", () => {
  it("reads the $5 price, $100 peak value and $50 off-peak value", () => {
    const v = parseVercelDocs(vercelMd);
    expect(v.price).toBe(5);
    expect(v.peakValue).toBe(100);
    expect(v.offPeakValue).toBe(50);
    expect(v.fiveHourPct).toBe(0.2);
  });

  it("reads the DeepSeek list prices and doubles them for peak", () => {
    const v = parseVercelDocs(vercelMd);
    expect(v.ratesOffPeak).toEqual({ input: 0.15, cached: 0.003, output: 0.6 });
    expect(v.ratesPeak).toEqual({ input: 0.3, cached: 0.006, output: 1.2 });
  });

  it("reads the peak hours and the holiday note", () => {
    expect(parseVercelDocs(vercelMd).peakHours).toBe(
      "Monday to Friday, 01:00 to 04:00 and 06:00 to 10:00 UTC. Chinese public holidays are off-peak.",
    );
  });

  it("rejects a page that no longer states the allowance", () => {
    expect(() => parseVercelDocs(vercelMd.replace("$100 at on-peak rates", "changed"))).toThrow(
      /missing/,
    );
  });
});

describe("parseRouterPlusDocs", () => {
  it("reads the $5 pass, $125 peak value, request limits and overage rates", () => {
    const r = parseRouterPlusDocs(passMd, vsMd);
    expect(r.price).toBe(5);
    expect(r.peakValue).toBe(125);
    expect(r.offPeakValue).toBe(62.5);
    expect(r.fiveHourPct).toBeNull();
    expect(r.concurrency).toBe(5);
    expect(r.rpm).toBe(60);
    expect(r.overage).toEqual({ input: 0.04, cached: 0.0008, output: 0.16 });
    expect(r.precision).toBe("FP8, with FP4 routed experts");
    expect(r.paused).toBe(true);
  });

  it("rejects a comparison page that changes the 5-hour row", () => {
    expect(() =>
      parseRouterPlusDocs(
        passMd,
        vsMd.replace("| 5-hour cap | 20% of the month | None |", "| 5-hour cap | None | None |"),
      ),
    ).toThrow(/changed shape/);
  });

  it("reads the text-relay (r.jina.ai) shape used as the static-host fallback", () => {
    const r = parseRouterPlusDocs(
      fixture("routerplus-pass-jina.md"),
      fixture("routerplus-vs-vercel-jina.md"),
    );
    expect(r.price).toBe(5);
    expect(r.peakValue).toBe(125);
    expect(r.concurrency).toBe(5);
    expect(r.rpm).toBe(60);
    expect(r.overage).toEqual({ input: 0.04, cached: 0.0008, output: 0.16 });
    expect(r.precision).toBe("FP8, with FP4 routed experts");
    expect(r.paused).toBe(true);
  });
});

describe("parseVendorDocs matches the baked data", () => {
  it("agrees with src/data/deepseek.json on every parsed figure", () => {
    const parsed = parseVendorDocs(vercelMd, passMd, vsMd);
    const vercel = baked.passes.find((p) => p.id === "vercel")!;
    const routerplus = baked.passes.find((p) => p.id === "routerplus")!;
    expect(parsed.vercel.price).toBe(vercel.price);
    expect(parsed.vercel.peakValue).toBe(vercel.peakValue);
    expect(parsed.vercel.offPeakValue).toBe(vercel.offPeakValue);
    expect(parsed.vercel.fiveHourPct).toBe(vercel.fiveHourPct);
    expect(parsed.vercel.ratesPeak).toEqual(baked.model.ratesPeak);
    expect(parsed.vercel.ratesOffPeak).toEqual(baked.model.ratesOffPeak);
    expect(parsed.routerplus.price).toBe(routerplus.price);
    expect(parsed.routerplus.peakValue).toBe(routerplus.peakValue);
    expect(parsed.routerplus.offPeakValue).toBe(routerplus.offPeakValue);
    expect(parsed.routerplus.concurrency).toBe(routerplus.concurrency);
    expect(parsed.routerplus.rpm).toBe(routerplus.rpm);
  });
});

describe("labels and peak state", () => {
  it("formats money and dates", () => {
    expect(usdLabel(100)).toBe("$100");
    expect(usdLabel(62.5)).toBe("$62.50");
    expect(checkedLabel(new Date("2026-12-29T00:00:00Z"))).toBe("December 29, 2026");
  });

  it("marks a weekday peak hour and an off-peak hour", () => {
    expect(peakState(new Date("2026-12-29T02:00:00Z")).peak).toBe(true);
    expect(peakState(new Date("2026-12-29T07:00:00Z")).peak).toBe(true);
    expect(peakState(new Date("2026-12-29T05:00:00Z")).peak).toBe(false);
    expect(peakState(new Date("2026-12-29T10:00:00Z")).peak).toBe(false);
  });

  it("treats the weekend as off-peak all day", () => {
    expect(peakState(new Date("2026-12-26T02:00:00Z")).peak).toBe(false);
    expect(peakState(new Date("2026-12-27T07:00:00Z")).peak).toBe(false);
  });
});
