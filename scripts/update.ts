// Re-reads the vendor docs, parses them, and rewrites src/data/deepseek.json.
// A doc that changed shape throws before anything is written, so a failed
// update never leaves the page with half-read figures.
// Run: bun scripts/update.ts

import { readFile, writeFile } from "node:fs/promises";

import type { DeepseekData } from "../src/lib/deepseek.ts";
import { checkedLabel, parseOpenKodoDocs, parseVendorDocs } from "../src/lib/vendor.ts";

const URLS = {
  vercel: "https://vercel.com/docs/ai-gateway/token-pass",
  routerplusPass: "https://routerplus.com/deepseek-pass/",
  routerplusVs: "https://routerplus.com/deepseek-pass/vs-vercel-token-pass/",
  openkodoPlans: "https://openkodo.ai/api/public/plans",
  openkodoStatus: "https://openkodo.ai/api/public/status",
};

const read = async (url: string, accept = "text/markdown"): Promise<string> => {
  const res = await fetch(url, { headers: { Accept: accept } });
  if (!res.ok) throw new Error(url + " answered " + res.status);
  return res.text();
};

const [vercelMd, passMd, vsMd, okPlansJson, okStatusJson] = await Promise.all([
  read(URLS.vercel),
  read(URLS.routerplusPass),
  read(URLS.routerplusVs),
  read(URLS.openkodoPlans, "application/json"),
  read(URLS.openkodoStatus, "application/json"),
]);
const facts = parseVendorDocs(vercelMd, passMd, vsMd);
const openkodoFacts = parseOpenKodoDocs(okPlansJson, okStatusJson);

const path = new URL("../src/data/deepseek.json", import.meta.url);
const data = JSON.parse(await readFile(path, "utf8")) as DeepseekData;
const now = new Date();

data.fetchedAt = now.toISOString();
data.checked = checkedLabel(now);
data.model.ratesOffPeak = facts.vercel.ratesOffPeak;
data.model.ratesPeak = facts.vercel.ratesPeak;
data.model.peakHours = facts.vercel.peakHours;

const vercel = data.passes.find((p) => p.id === "vercel");
const routerplus = data.passes.find((p) => p.id === "routerplus");
const openkodo = data.passes.find((p) => p.id === "openkodo");
if (!vercel || !routerplus || !openkodo) {
  throw new Error("src/data/deepseek.json is missing a pass");
}
if (
  Math.abs(openkodoFacts.rates.input - facts.vercel.ratesPeak.input) > 0.0001 ||
  Math.abs(openkodoFacts.rates.output - facts.vercel.ratesPeak.output) > 0.0001
) {
  throw new Error("OpenKodo and Vercel disagree on DeepSeek list rates");
}

vercel.price = facts.vercel.price;
vercel.peakValue = facts.vercel.peakValue;
vercel.offPeakValue = facts.vercel.offPeakValue;
vercel.fiveHourPct = facts.vercel.fiveHourPct;
vercel.fiveHourPeakValue =
  Math.round(facts.vercel.peakValue * facts.vercel.fiveHourPct * 100) / 100;

routerplus.price = facts.routerplus.price;
routerplus.peakValue = facts.routerplus.peakValue;
routerplus.offPeakValue = facts.routerplus.offPeakValue;
routerplus.concurrency = facts.routerplus.concurrency;
routerplus.rpm = facts.routerplus.rpm;
routerplus.precision = facts.routerplus.precision;
routerplus.availability = facts.routerplus.paused
  ? "Paused for new buyers. Existing passes keep working and renew."
  : "Open to new buyers.";
routerplus.overage =
  "Requests continue with prepaid credit at $" +
  facts.routerplus.overage.input +
  " input, $" +
  facts.routerplus.overage.cached +
  " cached input and $" +
  facts.routerplus.overage.output +
  " output per 1M tokens. Without credit, requests stop until renewal.";

openkodo.price = openkodoFacts.price;
openkodo.annualPrice = openkodoFacts.annualPrice;
openkodo.peakValue = openkodoFacts.peakValue;
openkodo.offPeakValue = openkodoFacts.offPeakValue;
openkodo.fiveHourPct = openkodoFacts.fiveHourPct;
openkodo.fiveHourPeakValue = openkodoFacts.fiveHourPeakValue;
openkodo.sevenDayPct = openkodoFacts.sevenDayPct;
openkodo.sevenDayPeakValue = openkodoFacts.sevenDayPeakValue;
openkodo.concurrency = openkodoFacts.concurrency;
openkodo.rpm = openkodoFacts.rpm;
openkodo.apiKeys = openkodoFacts.apiKeys;
openkodo.availability = "Open to new buyers";

data.speed ??= {};
data.speed.openkodo = {
  ...(typeof data.speed.openkodo === "object" && data.speed.openkodo
    ? (data.speed.openkodo as Record<string, unknown>)
    : {}),
  ttftSeconds: openkodoFacts.status.ttftSeconds,
  throughputTps: openkodoFacts.status.throughputTps,
  uptime30dPct: openkodoFacts.status.uptime30dPct,
  incidents90d: openkodoFacts.status.incidents90d,
  source: URLS.openkodoStatus,
  modelSource: "https://openkodo.ai/api/public/models",
};

await writeFile(path, JSON.stringify(data, null, 2) + "\n");
console.log(
  "Updated " +
    data.checked +
    ": Vercel $" +
    vercel.peakValue +
    " peak, RouterPlus $" +
    routerplus.peakValue +
    " peak, OpenKodo Lite $" +
    openkodo.peakValue +
    " at list price.",
);
