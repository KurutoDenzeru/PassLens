// Re-reads the vendor docs, parses them, and rewrites src/data/deepseek.json.
// A doc that changed shape throws before anything is written, so a failed
// update never leaves the page with half-read figures.
// Run: bun scripts/update.ts

import { readFile, writeFile } from "node:fs/promises";

import type { DeepseekData } from "../src/lib/deepseek.ts";
import { checkedLabel, parseVendorDocs } from "../src/lib/vendor.ts";

const URLS = {
  vercel: "https://vercel.com/docs/ai-gateway/token-pass",
  routerplusPass: "https://routerplus.com/deepseek-pass/",
  routerplusVs: "https://routerplus.com/deepseek-pass/vs-vercel-token-pass/",
};

const read = async (url: string): Promise<string> => {
  const res = await fetch(url, { headers: { Accept: "text/markdown" } });
  if (!res.ok) throw new Error(url + " answered " + res.status);
  return res.text();
};

const [vercelMd, passMd, vsMd] = await Promise.all([
  read(URLS.vercel),
  read(URLS.routerplusPass),
  read(URLS.routerplusVs),
]);
const facts = parseVendorDocs(vercelMd, passMd, vsMd);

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
if (!vercel || !routerplus) throw new Error("src/data/deepseek.json is missing a pass");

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

await writeFile(path, JSON.stringify(data, null, 2) + "\n");
console.log(
  "Updated " +
    data.checked +
    ": Vercel $" +
    vercel.peakValue +
    " peak, RouterPlus $" +
    routerplus.peakValue +
    " peak.",
);
