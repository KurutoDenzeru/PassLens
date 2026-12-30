// Parsers for the vendor docs. One implementation runs in scripts/update.ts
// (build time), the unit tests, and the browser refresh button, so the page
// can never read a figure one way at build and another way live.
// Every function is pure string work: no DOM, no node APIs.

export interface VendorRates {
  input: number;
  cached: number;
  output: number;
}

export interface VercelFacts {
  price: number;
  peakValue: number;
  offPeakValue: number;
  fiveHourPct: number;
  ratesOffPeak: VendorRates;
  ratesPeak: VendorRates;
  peakHours: string;
}

export interface RouterPlusFacts {
  price: number;
  peakValue: number;
  offPeakValue: number;
  fiveHourPct: null;
  concurrency: number;
  rpm: number;
  paused: boolean;
  overage: VendorRates;
  precision: string;
}

export interface OpenKodoPlansFacts {
  price: number;
  annualPrice: number;
  peakValue: number;
  offPeakValue: number;
  fiveHourPct: number;
  sevenDayPct: number;
  fiveHourPeakValue: number;
  sevenDayPeakValue: number;
  concurrency: number;
  rpm: number;
  apiKeys: number;
  contextTokens: number;
  maxOutputTokens: number;
  rates: VendorRates;
  ratesOffPeak: VendorRates;
  zeroDataRetention: boolean;
}

export interface OpenKodoStatusFacts {
  ttftSeconds: number;
  throughputTps: number;
  uptime30dPct: number;
  incidents90d: number;
}

export interface OpenKodoFacts extends OpenKodoPlansFacts {
  status: OpenKodoStatusFacts;
}

export interface MalibuPassFacts {
  price: number;
  plusPrice: number;
  peakValue: number;
  plusPeakValue: number;
  offPeakValue: number;
  plusOffPeakValue: number;
  concurrency: number;
  plusConcurrency: number;
  rpm: number;
  plusRpm: number;
  dailyPct: number;
  overage: VendorRates;
  soldOut: boolean;
  waitlist: boolean;
}

export interface MalibuStatsFacts {
  ttftSeconds: number;
  ttftP95Seconds: number;
  throughputTps: number;
  uptime24hPct: number;
  cacheHitRatePct: number;
  sampleCount24h: number;
  updatedAt: string;
}

export interface MalibuFacts extends MalibuPassFacts, MalibuStatsFacts {}

export interface VendorFacts {
  vercel: VercelFacts;
  routerplus: RouterPlusFacts;
}

const num = (raw: string | undefined): number | null => {
  if (raw == null) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
};

const need = (value: number | null, label: string): number => {
  if (value == null) throw new Error("Vendor doc changed shape: missing " + label);
  return value;
};

/** Reads Vercel's Token Pass markdown: price, DeepSeek allowance at both rate
 *  bases, the 5-hour share, the DeepSeek list prices and the peak windows. */
export function parseVercelDocs(md: string): VercelFacts {
  const price = need(
    num(md.match(/Token Pass\*\*:\s*\$([\d.]+)\s*per team per month/)?.[1]),
    "Vercel price",
  );
  const allowance = md.match(
    /^\|\s*DeepSeek V4\.1 Flash \(including[^|]*\|\s*\$([\d.]+) off-peak\s*\(\$([\d.]+) at on-peak rates\)/m,
  );
  const offPeakValue = need(num(allowance?.[1]), "Vercel DeepSeek off-peak value");
  const peakValue = need(num(allowance?.[2]), "Vercel DeepSeek peak value");
  const rates = md.match(
    /^\|\s*DeepSeek V4\.1 Flash\s*\|\s*\$([\d.]+)\s*\|\s*\$([\d.]+)\s*\|\s*\$([\d.]+)\s*\|/m,
  );
  const ratesOffPeak: VendorRates = {
    input: need(num(rates?.[1]), "Vercel input rate"),
    cached: need(num(rates?.[2]), "Vercel cached rate"),
    output: need(num(rates?.[3]), "Vercel output rate"),
  };
  const fiveHourPct =
    need(num(md.match(/capped at (\d+)% of your monthly allowance/)?.[1]), "Vercel 5-hour share") /
    100;
  const hours = md.match(
    /Monday to Friday, (\d{2}:\d{2} to \d{2}:\d{2} and \d{2}:\d{2} to \d{2}:\d{2}) UTC/,
  );
  if (!hours) throw new Error("Vendor doc changed shape: missing Vercel peak hours");
  const holidays = /Chinese public holidays/.test(md)
    ? " Chinese public holidays are off-peak."
    : "";
  if (peakValue <= 0 || offPeakValue <= 0 || ratesOffPeak.input <= 0 || ratesOffPeak.output <= 0) {
    throw new Error("Vercel figures out of range");
  }
  if (Math.abs(offPeakValue * 2 - peakValue) > 0.01)
    throw new Error("Vercel off-peak and peak values disagree");
  return {
    price,
    peakValue,
    offPeakValue,
    fiveHourPct,
    ratesOffPeak,
    ratesPeak: {
      input: ratesOffPeak.input * 2,
      cached: ratesOffPeak.cached * 2,
      output: ratesOffPeak.output * 2,
    },
    peakHours: "Monday to Friday, " + hours[1] + " UTC." + holidays,
  };
}

/** Reads the RouterPlus pass page and its comparison page. The pass page
 *  carries the allowance and request limits; the comparison page confirms the
 *  comparison basis and that RouterPlus states no 5-hour cap. */
export function parseRouterPlusDocs(passMd: string, vsMd: string): RouterPlusFacts {
  // Raw markdown and the text relay (r.jina.ai) space emphasis differently:
  // accept both shapes so a static host can refresh through the relay.
  const price = need(
    num(passMd.match(/Pay\s*[*_]{2}\$([\d.]+)[*_]{2}\s*a month/)?.[1]),
    "RouterPlus price",
  );
  const peakValue = need(
    num(passMd.match(/Get\s*[*_]{2,3}\$([\d.]+)[*_]{2,3}\s*of DeepSeek usage/)?.[1]),
    "RouterPlus peak value",
  );
  const concurrency = need(
    num(passMd.match(/(?:<dt>Requests at once<\/dt>\s*<dd>|Requests at once\s+)(\d+)/)?.[1]),
    "RouterPlus concurrency",
  );
  const rpm = need(
    num(passMd.match(/(?:<dt>Requests a minute<\/dt>\s*<dd>|Requests a minute\s+)(\d+)/)?.[1]),
    "RouterPlus rpm",
  );
  const overageMatch = passMd.match(
    /\$([\d.]+) input, \$([\d.]+) cached input and \$([\d.]+) output per 1M tokens/,
  );
  const overage: VendorRates = {
    input: need(num(overageMatch?.[1]), "RouterPlus overage input"),
    cached: need(num(overageMatch?.[2]), "RouterPlus overage cached"),
    output: need(num(overageMatch?.[3]), "RouterPlus overage output"),
  };
  const precision = passMd.match(/native precision:\s*([^.]+)\./)?.[1]?.trim();
  if (!precision) throw new Error("Vendor doc changed shape: missing RouterPlus precision");
  const paused = /new \$5, \$10 and \$50 passes are paused/.test(passMd);
  if (!/\| 5-hour cap \| 20% of the month \| None \|/.test(vsMd)) {
    throw new Error("Vendor doc changed shape: RouterPlus 5-hour cap row");
  }
  const vsRouter = need(
    num(vsMd.match(/DeepSeek usage\s*at DeepSeek's peak price\s*\|[^|]*\|\s*\$([\d.]+)\s*\|/)?.[1]),
    "RouterPlus comparison value",
  );
  if (Math.abs(vsRouter - peakValue) > 0.01)
    throw new Error("RouterPlus pages disagree on the monthly value");
  if (peakValue <= 0) throw new Error("RouterPlus figures out of range");
  return {
    price,
    peakValue,
    offPeakValue: peakValue / 2,
    fiveHourPct: null,
    concurrency,
    rpm,
    paused,
    overage,
    precision,
  };
}

interface RawOpenKodoPlan {
  code?: string;
  price_cents?: number;
  annual_price_cents?: number;
  included_credits_micros?: number;
  max_api_keys?: number;
  max_concurrency?: number;
  requests_per_minute?: number;
  credits_per_5h_micros?: number;
  credits_per_week_micros?: number;
  is_active?: boolean;
}

interface RawOpenKodoModel {
  code?: string;
  input_price_micros_per_mtok?: number;
  cached_input_price_micros_per_mtok?: number;
  cache_write_price_micros_per_mtok?: number;
  output_price_micros_per_mtok?: number;
  offpeak_input_price_micros_per_mtok?: number;
  offpeak_cached_input_price_micros_per_mtok?: number;
  offpeak_output_price_micros_per_mtok?: number;
  context_window?: number;
  max_output?: number;
  zero_data_retention?: boolean;
}

interface RawOpenKodoPlans {
  plans?: RawOpenKodoPlan[];
  models?: RawOpenKodoModel[];
}

interface RawOpenKodoStatus {
  groups?: {
    key?: string;
    rows?: { key?: string; ttft_sec?: number; tok_per_sec?: number }[];
  }[];
  components?: { key?: string; history?: { uptime?: number }[] }[];
  incidents?: unknown[];
}

const parseJsonPayload = (raw: string): unknown => {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  const body = start >= 0 && end > start ? raw.slice(start, end + 1) : raw;
  return JSON.parse(body);
};

const micro = (value: number | undefined, label: string): number => {
  const n = need(value != null ? value : null, label);
  if (n <= 0) throw new Error("OpenKodo figures out of range: " + label);
  return n / 1_000_000;
};

/** Reads the public OpenKodo plans JSON for Lite, plus the DeepSeek V4.1 Flash
 *  1214 entry in the public model catalog. */
export function parseOpenKodoPlans(raw: string): OpenKodoPlansFacts {
  const data = parseJsonPayload(raw) as RawOpenKodoPlans;
  const lite = data.plans?.find((plan) => plan.code === "lite");
  if (!lite) throw new Error("OpenKodo plans changed shape: missing Lite plan");
  const model = data.models?.find((m) => m.code === "deepseek-v4.1-flash-1214");
  if (!model) throw new Error("OpenKodo plans changed shape: missing DeepSeek 1214");

  const price = need(lite.price_cents != null ? lite.price_cents / 100 : null, "OpenKodo price");
  const annualPrice = need(
    lite.annual_price_cents != null ? lite.annual_price_cents / 100 : null,
    "OpenKodo annual price",
  );
  const included = micro(lite.included_credits_micros, "OpenKodo allowance");
  const fiveHour = micro(lite.credits_per_5h_micros, "OpenKodo 5-hour cap");
  const sevenDay = micro(lite.credits_per_week_micros, "OpenKodo 7-day cap");
  const fiveHourPct = Math.round((fiveHour / included) * 100) / 100;
  const sevenDayPct = Math.round((sevenDay / included) * 100) / 100;
  const concurrency = need(lite.max_concurrency ?? null, "OpenKodo concurrency");
  const rpm = need(lite.requests_per_minute ?? null, "OpenKodo rpm");
  const apiKeys = need(lite.max_api_keys ?? null, "OpenKodo API keys");
  const contextTokens = need(model.context_window ?? null, "OpenKodo context");
  const maxOutputTokens = need(model.max_output ?? null, "OpenKodo max output");

  const rate = (value: number | undefined, label: string): number =>
    need(value != null ? value / 1_000_000 : null, "OpenKodo " + label);
  const rates: VendorRates = {
    input: rate(model.input_price_micros_per_mtok, "input rate"),
    cached: rate(model.cached_input_price_micros_per_mtok, "cached rate"),
    output: rate(model.output_price_micros_per_mtok, "output rate"),
  };
  const ratesOffPeak: VendorRates = {
    input: rate(model.offpeak_input_price_micros_per_mtok, "off-peak input rate"),
    cached: rate(model.offpeak_cached_input_price_micros_per_mtok, "off-peak cached rate"),
    output: rate(model.offpeak_output_price_micros_per_mtok, "off-peak output rate"),
  };
  if (Math.abs(rates.cached - ratesOffPeak.cached * 2) > 0.0001) {
    throw new Error("OpenKodo cached rates disagree with peak and off-peak");
  }
  if (Math.abs(rates.input - ratesOffPeak.input * 2) > 0.0001) {
    throw new Error("OpenKodo input rates disagree with peak and off-peak");
  }
  if (Math.abs(rates.output - ratesOffPeak.output * 2) > 0.0001) {
    throw new Error("OpenKodo output rates disagree with peak and off-peak");
  }
  if ((model.cache_write_price_micros_per_mtok ?? 0) !== 0) {
    throw new Error("OpenKodo now charges a cache write fee");
  }

  return {
    price,
    annualPrice,
    peakValue: included,
    offPeakValue: included,
    fiveHourPct,
    sevenDayPct,
    fiveHourPeakValue: fiveHour,
    sevenDayPeakValue: sevenDay,
    concurrency,
    rpm,
    apiKeys,
    contextTokens,
    maxOutputTokens,
    rates,
    ratesOffPeak,
    zeroDataRetention: model.zero_data_retention === true,
  };
}

/** Reads the public status JSON: Lite/Go/Pro tier median speed, 30-day
 *  models uptime and the 90-day incident count. */
export function parseOpenKodoStatus(raw: string): OpenKodoStatusFacts {
  const data = parseJsonPayload(raw) as RawOpenKodoStatus;
  const tier = data.groups
    ?.find((group) => group.key === "inference")
    ?.rows?.find((row) => row.key === "tier_go_pro");
  if (!tier) throw new Error("OpenKodo status changed shape: missing plan tier");
  const ttftSeconds = need(tier.ttft_sec ?? null, "OpenKodo TTFT");
  const throughputTps = need(tier.tok_per_sec ?? null, "OpenKodo throughput");
  const history = data.components?.find((component) => component.key === "models")?.history ?? [];
  const uptimes = history
    .map((entry) => entry.uptime)
    .filter((value): value is number => typeof value === "number");
  if (!uptimes.length) throw new Error("OpenKodo status changed shape: missing uptime");
  const average = uptimes.reduce((sum, value) => sum + value, 0) / uptimes.length;
  return {
    ttftSeconds,
    throughputTps,
    uptime30dPct: Math.round(average * 100) / 100,
    incidents90d: Array.isArray(data.incidents) ? data.incidents.length : 0,
  };
}

/** OpenKodo plan terms plus live status. */
export function parseOpenKodoDocs(plansRaw: string, statusRaw: string): OpenKodoFacts {
  return {
    ...parseOpenKodoPlans(plansRaw),
    status: parseOpenKodoStatus(statusRaw),
  };
}

/** Reads the Malibu passes HTML: Pass and Pass Plus prices, allowances,
 *  concurrency, rpm, daily cap, overage rates and sold-out state. */
export function parseMalibuPasses(html: string): MalibuPassFacts {
  const prices = [...html.matchAll(/<p class="price">\$([\d.]+)<small>a month<\/small><\/p>/g)];
  const allowances = [...html.matchAll(/<b>\$(\d+)<\/b> of DeepSeek usage at its peak price/g)];
  const concurrency = [...html.matchAll(/Requests at once<\/dt><dd>(\d+)<\/dd>/g)];
  const rpm = [...html.matchAll(/Requests a minute<\/dt><dd>(\d+)<\/dd>/g)];
  const price = need(num(prices[0]?.[1]), "Malibu Pass price");
  const plusPrice = need(num(prices[1]?.[1]), "Malibu Pass Plus price");
  const peakValue = need(num(allowances[0]?.[1]), "Malibu Pass allowance");
  const plusPeakValue = need(num(allowances[1]?.[1]), "Malibu Pass Plus allowance");
  const passConcurrency = need(num(concurrency[0]?.[1]), "Malibu Pass concurrency");
  const plusConcurrency = need(num(concurrency[1]?.[1]), "Malibu Pass Plus concurrency");
  const passRpm = need(num(rpm[0]?.[1]), "Malibu Pass rpm");
  const plusRpm = need(num(rpm[1]?.[1]), "Malibu Pass Plus rpm");
  const dailyPct =
    need(num(html.match(/up to (\d+)% of your month in any 24 hours/)?.[1]), "Malibu daily cap") /
    100;
  const overageMatch = html.match(
    /Pay-as-you-go costs\s*<span[^>]*>\$([\d.]+)<\/span>\s*input,\s*<span[^>]*>\$([\d.]+)<\/span>\s*cached input and\s*<span[^>]*>\$([\d.]+)<\/span>\s*output/,
  );
  const overage: VendorRates = {
    input: need(num(overageMatch?.[1]), "Malibu overage input"),
    cached: need(num(overageMatch?.[2]), "Malibu overage cached"),
    output: need(num(overageMatch?.[3]), "Malibu overage output"),
  };
  if (price <= 0 || peakValue <= 0 || plusPeakValue <= 0 || dailyPct <= 0) {
    throw new Error("Malibu figures out of range");
  }
  return {
    price,
    plusPrice,
    peakValue,
    plusPeakValue,
    offPeakValue: peakValue / 2,
    plusOffPeakValue: plusPeakValue / 2,
    concurrency: passConcurrency,
    plusConcurrency,
    rpm: passRpm,
    plusRpm,
    dailyPct,
    overage,
    soldOut: /Round 1 is sold out/i.test(html),
    waitlist: /waitlist/i.test(html),
  };
}

interface RawMalibuModelStats {
  ttft_p50_ms?: number;
  ttft_p95_ms?: number;
  decode_tok_per_s_p50?: number;
  uptime_24h_pct?: number;
  cache_hit_rate_pct?: number;
  sample_count_24h?: number;
}

interface RawMalibuStats {
  updated_at?: string;
  models?: Record<string, RawMalibuModelStats>;
}

/** Reads Malibu's public 24-hour model stats for DeepSeek V4.1 Flash 1214. */
export function parseMalibuStats(raw: string): MalibuStatsFacts {
  const data = parseJsonPayload(raw) as RawMalibuStats;
  const model = data.models?.["deepseek-v4.1-flash-1214"];
  if (!model) throw new Error("Malibu stats changed shape: missing DeepSeek 1214");
  const ms = (value: number | undefined, label: string): number =>
    need(value != null ? value : null, "Malibu " + label);
  const seconds = (value: number): number => Math.round(value / 10) / 100;
  return {
    ttftSeconds: seconds(ms(model.ttft_p50_ms, "TTFT p50")),
    ttftP95Seconds: seconds(ms(model.ttft_p95_ms, "TTFT p95")),
    throughputTps: ms(model.decode_tok_per_s_p50, "throughput"),
    uptime24hPct: ms(model.uptime_24h_pct, "uptime"),
    cacheHitRatePct: ms(model.cache_hit_rate_pct, "cache hit rate"),
    sampleCount24h: ms(model.sample_count_24h, "sample count"),
    updatedAt: data.updated_at ?? "",
  };
}

/** Malibu pass terms plus live 24-hour stats. */
export function parseMalibuDocs(passHtml: string, statsRaw: string): MalibuFacts {
  return {
    ...parseMalibuPasses(passHtml),
    ...parseMalibuStats(statsRaw),
  };
}

/** Vercel and RouterPlus vendor docs. Throws with a clear message when any
 *  file changed shape, so a refresh fails closed rather than half-applying. */
export function parseVendorDocs(
  vercelMd: string,
  routerplusPassMd: string,
  routerplusVsMd: string,
): VendorFacts {
  return {
    vercel: parseVercelDocs(vercelMd),
    routerplus: parseRouterPlusDocs(routerplusPassMd, routerplusVsMd),
  };
}

/** Dates as the page writes them: "December 29, 2026". */
export function checkedLabel(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** Money with cents only where the figure needs them: $100, $62.50. */
export function usdLabel(v: number): string {
  return "$" + (Number.isInteger(v) ? String(v) : v.toFixed(2));
}

/** A peak check for a UTC instant: Monday to Friday, 01:00-04:00 and
 *  06:00-10:00 UTC. Chinese public holidays are not known here; the page
 *  says they are excepted. */
export function peakState(now: Date): {
  peak: boolean;
  hour: number;
  weekday: number;
  nextChange: string;
  nextLabel: string;
} {
  const hour = now.getUTCHours();
  const weekday = now.getUTCDay();
  const isWeekday = weekday >= 1 && weekday <= 5;
  const peak = isWeekday && ((hour >= 1 && hour < 4) || (hour >= 6 && hour < 10));
  const pad = (h: number) => String(h).padStart(2, "0") + ":00";
  if (peak) {
    return {
      peak: true,
      hour,
      weekday,
      nextChange: pad(hour < 4 ? 4 : 10),
      nextLabel: "Off-peak starts",
    };
  }
  if (isWeekday && hour < 1)
    return { peak: false, hour, weekday, nextChange: "01:00", nextLabel: "Peak starts" };
  if (isWeekday && hour >= 4 && hour < 6)
    return { peak: false, hour, weekday, nextChange: "06:00", nextLabel: "Peak starts" };
  const weekendOrFridayLate = (weekday === 5 && hour >= 10) || weekday === 0 || weekday === 6;
  return {
    peak: false,
    hour,
    weekday,
    nextChange: weekendOrFridayLate ? "Monday 01:00" : "01:00",
    nextLabel: "Peak starts",
  };
}
