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

/** All three vendor docs. Throws with a clear message when any file changed
 *  shape, so a refresh fails closed rather than half-applying new figures. */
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
