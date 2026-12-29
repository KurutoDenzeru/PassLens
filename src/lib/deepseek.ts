// Pure rules for the one-model comparison. Every figure on the page comes
// from src/data/deepseek.json; this file only derives what the two sources
// do not state directly, and keeps the derivation testable.

export interface Rates {
  input: number;
  cached: number;
  output: number;
}

export interface Pass {
  id: string;
  label: string;
  short: string;
  vendor: string;
  price: number;
  annualPrice?: number;
  src: string;
  /** DeepSeek value of the monthly allowance, at DeepSeek peak rates. */
  peakValue: number;
  /** DeepSeek value of the monthly allowance, at DeepSeek off-peak rates. */
  offPeakValue: number;
  /** Share of the monthly allowance a 5-hour window allows, or null. */
  fiveHourPct: number | null;
  fiveHourPeakValue: number | null;
  /** Share of the monthly allowance a 7-day window allows, or null. */
  sevenDayPct?: number | null;
  sevenDayPeakValue?: number | null;
  availability: string;
  scope: string;
  windowNote: string;
  concurrency: number | null;
  rpm: number | null;
  tpm: number | null;
  apiKeys?: number | null;
  precision: string | null;
  overage: string;
}

export interface Tier {
  label: string;
  vendor: string;
  price: number;
  peakValue: number;
  offPeakValue?: number;
  fiveHourPct: number | null;
  concurrency?: number | null;
  rpm?: number | null;
  src: string;
}

export interface DeepseekData {
  fetchedAt: string;
  /** First read stamp, kept across refreshes so datePublished stays fixed. */
  publishedAt?: string;
  checked: string;
  model: {
    name: string;
    short: string;
    slug: string;
    ratesOffPeak: Rates;
    ratesPeak: Rates;
    peakHours: string;
  };
  passes: Pass[];
  tiers: Tier[];
  exampleMonth: { input: number; cached: number; output: number };
  speed?: Record<string, unknown>;
  sources: Record<string, string>;
}

/** Cost of one month of tokens, in dollars. Volumes are in millions. */
export const monthCost = (
  rates: Rates,
  v: { input: number; cached: number; output: number },
): number => rates.input * v.input + rates.cached * v.cached + rates.output * v.output;

/** Value per dollar paid, at peak rates. The headline comparison. */
export const valueMultiple = (p: Pass): number => p.peakValue / p.price;

/** Extra peak-rate value of the leading pass over the other, in dollars. */
export const gap = (a: Pass, b: Pass): number => Math.abs(a.peakValue - b.peakValue);

/** Peak value usable in a 5-hour window: null means no cap publishes one. */
export const fiveHourValue = (p: Pass): number | null => p.fiveHourPeakValue;

/** Vercel bills off-peak 24/7 and RouterPlus bills peak all day, so each
 *  states a half-rate equivalent. OpenKodo meters list price dynamically, so
 *  its $40 allowance is $40 at either rate. */
export const offPeakIsHalf = (p: Pass): boolean =>
  p.id === "openkodo"
    ? Math.abs(p.offPeakValue - p.peakValue) < 0.01
    : Math.abs(p.offPeakValue * 2 - p.peakValue) < 0.01;

/** The example month, costed at both rate sets, rounded to cents. */
export const exampleCosts = (d: DeepseekData): { peak: number; offPeak: number } => ({
  peak: Math.round(monthCost(d.model.ratesPeak, d.exampleMonth) * 100) / 100,
  offPeak: Math.round(monthCost(d.model.ratesOffPeak, d.exampleMonth) * 100) / 100,
});

/** Whole extra months of the cheaper-on-paper direct API the pass covers. */
export const monthsOfApi = (p: Pass, d: DeepseekData): number => {
  const { peak } = exampleCosts(d);
  return Math.round((p.peakValue / peak) * 100) / 100;
};

export interface FrontierInput {
  id: string;
  label: string;
  vendor: string;
  price: number;
  peakValue: number;
}

export interface FrontierPoint extends FrontierInput {
  /** Peak value bought per dollar: the chart's vertical axis. */
  multiple: number;
  /** True when no other option is at least as cheap and at least as good per dollar. */
  onFrontier: boolean;
}

/** Pareto frontier over two objectives: pay less (price) and get more per
 *  dollar (peak value / price). A point is dominated when another point is no
 *  more expensive and gives at least as much per dollar, with one strict win.
 *  Ties stay on the frontier because neither point beats the other. */
export const paretoFrontier = (items: FrontierInput[]): FrontierPoint[] =>
  items.map((item) => {
    const multiple = item.peakValue / item.price;
    const dominated = items.some((other) => {
      if (other.id === item.id) return false;
      const otherMultiple = other.peakValue / other.price;
      const noWorse = other.price <= item.price && otherMultiple >= multiple;
      const strictlyBetter = other.price < item.price || otherMultiple > multiple;
      return noWorse && strictlyBetter;
    });
    return { ...item, multiple, onFrontier: !dominated };
  });

/** The three passes and the larger tiers on one frontier. */
export const passFrontier = (d: DeepseekData): FrontierPoint[] =>
  paretoFrontier([
    ...d.passes.map((p) => ({
      id: p.id,
      label: p.label,
      vendor: p.vendor,
      price: p.price,
      peakValue: p.peakValue,
    })),
    ...d.tiers.map((t, i) => ({
      id: "tier-" + i,
      label: t.label,
      vendor: t.vendor,
      price: t.price,
      peakValue: t.peakValue,
    })),
  ]);
