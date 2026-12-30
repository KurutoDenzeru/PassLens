import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import data from "../data/deepseek.json";
import type { DeepseekData } from "./deepseek";
import {
  checkedLabel,
  parseMalibuDocs,
  parseMalibuPasses,
  parseMalibuStats,
  parseOpenKodoDocs,
  parseOpenKodoPlans,
  parseOpenKodoStatus,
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
const okPlans = fixture("openkodo-plans.json");
const okStatus = fixture("openkodo-status.json");
const malibuHtml = fixture("malibu-passes.html");
const malibuStats = fixture("malibu-stats.json");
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

  it("agrees with src/data/deepseek.json on OpenKodo Lite", () => {
    const parsed = parseOpenKodoDocs(okPlans, okStatus);
    const pass = baked.passes.find((p) => p.id === "openkodo")!;
    const speed = (baked.speed as Record<string, Record<string, unknown>>).openkodo;
    expect(parsed.price).toBe(pass.price);
    expect(parsed.annualPrice).toBe(pass.annualPrice);
    expect(parsed.peakValue).toBe(pass.peakValue);
    expect(parsed.offPeakValue).toBe(pass.offPeakValue);
    expect(parsed.fiveHourPct).toBe(pass.fiveHourPct);
    expect(parsed.sevenDayPct).toBe(pass.sevenDayPct);
    expect(parsed.concurrency).toBe(pass.concurrency);
    expect(parsed.rpm).toBe(pass.rpm);
    expect(parsed.status.ttftSeconds).toBe(speed.ttftSeconds);
    expect(parsed.status.throughputTps).toBe(speed.throughputTps);
    expect(parsed.status.uptime30dPct).toBe(speed.uptime30dPct);
    expect(parsed.status.incidents90d).toBe(speed.incidents90d);
  });
});

describe("parseOpenKodoDocs", () => {
  it("reads Lite price, allowance, caps, rates and status", () => {
    const o = parseOpenKodoDocs(okPlans, okStatus);
    expect(o.price).toBe(4.9);
    expect(o.annualPrice).toBe(49);
    expect(o.peakValue).toBe(40);
    expect(o.offPeakValue).toBe(40);
    expect(o.fiveHourPct).toBe(0.1);
    expect(o.sevenDayPct).toBe(0.25);
    expect(o.fiveHourPeakValue).toBe(4);
    expect(o.sevenDayPeakValue).toBe(10);
    expect(o.concurrency).toBe(3);
    expect(o.rpm).toBe(60);
    expect(o.apiKeys).toBe(5);
    expect(o.rates).toEqual({ input: 0.3, cached: 0.006, output: 1.2 });
    expect(o.ratesOffPeak).toEqual({ input: 0.15, cached: 0.003, output: 0.6 });
    expect(o.contextTokens).toBe(1000000);
    expect(o.maxOutputTokens).toBe(393216);
    expect(o.zeroDataRetention).toBe(true);
    expect(o.status).toEqual({
      ttftSeconds: 10.5,
      throughputTps: 270,
      uptime30dPct: 99.97,
      incidents90d: 8,
    });
  });

  it("accepts the Jina wrapper around the JSON API response", () => {
    const wrapped = "Title: plans\n\nMarkdown Content:\n" + okPlans;
    expect(parseOpenKodoPlans(wrapped).peakValue).toBe(40);
    expect(
      parseOpenKodoStatus("Title: status\n\nMarkdown Content:\n" + okStatus).incidents90d,
    ).toBe(8);
  });

  it("rejects a plan update that removes the $40 cap", () => {
    expect(() =>
      parseOpenKodoPlans(
        okPlans.replace('"included_credits_micros": 40000000', '"included_credits_micros": 0'),
      ),
    ).toThrow(/out of range/);
  });
});

describe("parseMalibuDocs", () => {
  it("reads Pass and Pass Plus price, allowance, concurrency and rpm", () => {
    const m = parseMalibuPasses(malibuHtml);
    expect(m.price).toBe(4.99);
    expect(m.plusPrice).toBe(9.99);
    expect(m.peakValue).toBe(125);
    expect(m.plusPeakValue).toBe(260);
    expect(m.offPeakValue).toBe(62.5);
    expect(m.plusOffPeakValue).toBe(130);
    expect(m.concurrency).toBe(3);
    expect(m.plusConcurrency).toBe(4);
    expect(m.rpm).toBe(30);
    expect(m.plusRpm).toBe(60);
    expect(m.dailyPct).toBe(0.2);
    expect(m.overage).toEqual({ input: 0.099, cached: 0.002, output: 0.395 });
    expect(m.soldOut).toBe(true);
    expect(m.waitlist).toBe(true);
  });

  it("reads the 24-hour model stats", () => {
    const s = parseMalibuStats(malibuStats);
    expect(s).toEqual({
      ttftSeconds: 1.99,
      ttftP95Seconds: 5.79,
      throughputTps: 207.3,
      uptime24hPct: 99.77,
      cacheHitRatePct: 95.42,
      sampleCount24h: 13039,
      updatedAt: "2026-12-30T17:44:27Z",
    });
  });

  it("agrees with src/data/deepseek.json on Malibu", () => {
    const parsed = parseMalibuDocs(malibuHtml, malibuStats);
    const pass = baked.passes.find((p) => p.id === "malibu")!;
    const speed = (baked.speed as Record<string, Record<string, unknown>>).malibu;
    expect(parsed.price).toBe(pass.price);
    expect(parsed.peakValue).toBe(pass.peakValue);
    expect(parsed.offPeakValue).toBe(pass.offPeakValue);
    expect(parsed.dailyPct).toBe(pass.dailyPct);
    expect(parsed.concurrency).toBe(pass.concurrency);
    expect(parsed.rpm).toBe(pass.rpm);
    expect(parsed.ttftSeconds).toBe(speed.ttftSeconds);
    expect(parsed.ttftP95Seconds).toBe(speed.ttftP95Seconds);
    expect(parsed.throughputTps).toBe(speed.throughputTps);
    expect(parsed.uptime24hPct).toBe(speed.uptime24hPct);
    expect(parsed.cacheHitRatePct).toBe(speed.cacheHitRatePct);
    expect(parsed.sampleCount24h).toBe(speed.sampleCount24h);
  });

  it("rejects a pass page without the daily cap", () => {
    expect(() => parseMalibuPasses(malibuHtml.replace(/up to \d+% of your month/g, "x"))).toThrow(
      /missing/,
    );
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
