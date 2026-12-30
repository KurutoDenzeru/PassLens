// Homepage runtime: theme, live peak clock, rate scrubber, vendor refresh and year.
// Bundled by Astro from TypeScript; no public JavaScript files are loaded.
import {
  checkedLabel,
  parseMalibuDocs,
  parseOpenKodoDocs,
  parseVendorDocs,
  peakState,
  usdLabel,
} from "@/lib/vendor";
import type { MalibuFacts, OpenKodoFacts, VendorFacts } from "@/lib/vendor";

import deepseekData from "../data/deepseek.json";

const rateLabel = (v: number): string => "$" + (v >= 0.1 ? v.toFixed(2) : String(+v.toFixed(4)));
const priceLabel = (v: number): string => "$" + (Number.isInteger(v) ? v : String(v));

type HomepageFacts = VendorFacts & { openkodo: OpenKodoFacts; malibu: MalibuFacts };

document.querySelectorAll<HTMLElement>("[data-year]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

const root = document.documentElement;
const themeBtn = document.querySelector<HTMLButtonElement>("[data-theme-toggle]");
const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

const syncTheme = () => {
  const dark = root.dataset.theme === "dark";
  root.dataset.tone = dark ? "dark" : "light";
  themeBtn?.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  themeBtn?.setAttribute("data-tooltip", dark ? "Switch to light theme" : "Switch to dark theme");
  if (metaTheme) metaTheme.content = dark ? "#141413" : "#faf9f5";
};
syncTheme();
themeBtn?.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("passlens.theme", next);
  } catch {}
  syncTheme();
});

// Peak-hours bar: draggable UTC-hour scrubber with a reset to now.
let currentRates = { peak: deepseekData.model.ratesPeak, off: deepseekData.model.ratesOffPeak };
let previewHour: number | null = null;
let scrubbing = false;
const isPeakHour = (h: number) => (h >= 1 && h < 4) || (h >= 6 && h < 10);
const hourBars = document.querySelector<HTMLElement>("[data-hour-bars]");
const rateStateEl = document.querySelector<HTMLElement>("[data-rate-state]");
const rateSelLabel = document.querySelector<HTMLElement>("[data-rate-selected-label]");
const rateSel = {
  input: document.querySelector<HTMLElement>('[data-bind="rate-sel-input"]'),
  cached: document.querySelector<HTMLElement>('[data-bind="rate-sel-cached"]'),
  output: document.querySelector<HTMLElement>('[data-bind="rate-sel-output"]'),
  okInput: document.querySelector<HTMLElement>('[data-bind="rate-ok-input"]'),
  okCached: document.querySelector<HTMLElement>('[data-bind="rate-ok-cached"]'),
  okOutput: document.querySelector<HTMLElement>('[data-bind="rate-ok-output"]'),
  malibuInput: document.querySelector<HTMLElement>('[data-bind="rate-malibu-input"]'),
  malibuCached: document.querySelector<HTMLElement>('[data-bind="rate-malibu-cached"]'),
  malibuOutput: document.querySelector<HTMLElement>('[data-bind="rate-malibu-output"]'),
};
const rateReset = document.querySelector<HTMLButtonElement>("[data-rate-reset]");

const renderClock = () => {
  const now = new Date();
  const currentHour = now.getUTCHours();
  const selected = previewHour ?? currentHour;
  const preview = previewHour != null;
  const peak = preview ? isPeakHour(selected) : peakState(now).peak;
  const hourLabel = String(selected).padStart(2, "0") + ":00 UTC";
  hourBars?.querySelectorAll<HTMLElement>("[data-hour]").forEach((cell) => {
    const h = Number(cell.dataset.hour);
    cell.classList.toggle("is-now", h === currentHour);
    cell.classList.toggle("is-selected", h === selected);
  });
  hourBars?.setAttribute("aria-valuenow", String(selected));
  hourBars?.setAttribute("aria-valuetext", hourLabel + ", " + (peak ? "peak" : "off-peak"));
  if (rateStateEl) {
    rateStateEl.textContent =
      (preview ? "Weekday " : "Now ") + hourLabel + " · " + (peak ? "Peak" : "Off-peak");
  }
  if (rateSelLabel) {
    rateSelLabel.textContent = hourLabel + " · " + (peak ? "Peak" : "Off-peak");
  }
  const r = peak ? currentRates.peak : currentRates.off;
  if (rateSel.input) rateSel.input.textContent = rateLabel(r.input);
  if (rateSel.cached) rateSel.cached.textContent = rateLabel(r.cached);
  if (rateSel.output) rateSel.output.textContent = rateLabel(r.output);
  if (rateSel.okInput) rateSel.okInput.textContent = rateLabel(r.input);
  if (rateSel.okCached) rateSel.okCached.textContent = rateLabel(r.cached);
  if (rateSel.okOutput) rateSel.okOutput.textContent = rateLabel(r.output);
  // Malibu Pass counts usage at DeepSeek peak list prices all day.
  if (rateSel.malibuInput) rateSel.malibuInput.textContent = rateLabel(currentRates.peak.input);
  if (rateSel.malibuCached) rateSel.malibuCached.textContent = rateLabel(currentRates.peak.cached);
  if (rateSel.malibuOutput) rateSel.malibuOutput.textContent = rateLabel(currentRates.peak.output);
};

const hourFromPointer = (clientX: number): number => {
  if (!hourBars) return new Date().getUTCHours();
  const rect = hourBars.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  return Math.min(23, Math.floor(ratio * 24));
};

hourBars?.addEventListener("pointerdown", (e) => {
  scrubbing = true;
  hourBars.setPointerCapture(e.pointerId);
  previewHour = hourFromPointer(e.clientX);
  renderClock();
});
hourBars?.addEventListener("pointermove", (e) => {
  if (!scrubbing) return;
  previewHour = hourFromPointer(e.clientX);
  renderClock();
});
const endScrub = (e: PointerEvent) => {
  if (!scrubbing) return;
  scrubbing = false;
  try {
    hourBars?.releasePointerCapture(e.pointerId);
  } catch {}
};
hourBars?.addEventListener("pointerup", endScrub);
hourBars?.addEventListener("pointercancel", endScrub);
hourBars?.addEventListener("keydown", (e) => {
  const cur = previewHour ?? new Date().getUTCHours();
  let next: number | null = null;
  if (e.key === "ArrowLeft") next = (cur + 23) % 24;
  else if (e.key === "ArrowRight") next = (cur + 1) % 24;
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = 23;
  if (next != null) {
    e.preventDefault();
    previewHour = next;
    renderClock();
  }
});
rateReset?.addEventListener("click", () => {
  previewHour = null;
  renderClock();
});

// Live peak / off-peak status and current-hour marker, in UTC.
const tick = () => {
  const now = new Date();
  const state = peakState(now);
  const hh = String(now.getUTCHours()).padStart(2, "0");
  const mm = String(now.getUTCMinutes()).padStart(2, "0");
  const live = document.querySelector<HTMLElement>("[data-live-peak]");
  if (live) {
    live.classList.toggle("is-peak", state.peak);
    const text = live.querySelector<HTMLElement>("[data-live-text]");
    if (text) {
      text.textContent =
        (state.peak ? "Peak right now" : "Off-peak right now") +
        " · " +
        hh +
        ":" +
        mm +
        " UTC · " +
        state.nextLabel +
        " " +
        state.nextChange;
    }
  }
  renderClock();
};
tick();
window.setInterval(tick, 30_000);

// Pareto frontier filter: all, frontier, or dominated points.
const pareto = document.querySelector<HTMLElement>(".pareto");
const paretoFilters = document.querySelectorAll<HTMLButtonElement>("[data-pareto-filter]");
paretoFilters.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.paretoFilter ?? "all";
    if (pareto) pareto.dataset.filter = filter;
    paretoFilters.forEach((other) => {
      const active = other === btn;
      other.classList.toggle("is-active", active);
      other.setAttribute("aria-pressed", active ? "true" : "false");
    });
  });
});

// Runtime refresh: re-read the vendor docs, parse, and update the figures.
const VERCEL_DOC = "https://vercel.com/docs/ai-gateway/token-pass";
const RP_PASS = "https://routerplus.com/deepseek-pass/";
const RP_VS = "https://routerplus.com/deepseek-pass/vs-vercel-token-pass/";
const OK_PLANS = "https://openkodo.ai/api/public/plans";
const OK_STATUS = "https://openkodo.ai/api/public/status";
const MALIBU_PASSES = "https://malibu.tech/passes/";
const MALIBU_STATS = "https://api.malibu.tech/v1/stats/models";
const STATUS_KEY = "passlens.refreshed";
const THROTTLE_MS = 10 * 60_000;

const viaProxy = async (url: string): Promise<string> => {
  const res = await fetch("/api/raw?url=" + encodeURIComponent(url));
  if (!res.ok) throw new Error("read relay answered " + res.status);
  return res.text();
};
// Public text relay fallback: it sends CORS headers, so the refresh works
// on a static host that has no /api/raw route. The parser accepts its shape.
const viaJina = async (url: string): Promise<string> => {
  const res = await fetch("https://r.jina.ai/" + url, { headers: { Accept: "text/plain" } });
  if (!res.ok) throw new Error("text relay answered " + res.status);
  return res.text();
};
const readVercelDirect = async (): Promise<string> => {
  const res = await fetch(VERCEL_DOC + ".md", { headers: { Accept: "text/markdown" } });
  if (!res.ok) throw new Error("direct read answered " + res.status);
  const body = await res.text();
  if (!body.includes("Token Pass")) throw new Error("unexpected reply");
  return body;
};
// The passes page sends CORS headers, so a static host can read it directly.
const readMalibuDirect = async (url: string, accept: string): Promise<string> => {
  const res = await fetch(url, { headers: { Accept: accept } });
  if (!res.ok) throw new Error("Malibu answered " + res.status);
  return res.text();
};
const readDoc = async (attempts: (() => Promise<string>)[]): Promise<string> => {
  let last: unknown = new Error("no reader answered");
  for (const attempt of attempts) {
    try {
      const body = await attempt();
      if (body.trim().length > 100) return body;
      last = new Error("empty reply");
    } catch (err) {
      last = err;
    }
  }
  throw last instanceof Error ? last : new Error("read failed");
};
// The loopback relay only exists under astro dev and scripts/serve.ts.
// On any other host go straight to the public text relay, so no 404 is
// logged before the fallback runs.
const hasLocalRelay = ["localhost", "127.0.0.1", "::1"].includes(location.hostname);
const fetchFacts = async (): Promise<HomepageFacts> => {
  const vercel = await readDoc([
    readVercelDirect,
    () => viaProxy(VERCEL_DOC),
    () => viaJina(VERCEL_DOC),
  ]);
  const [pass, vs, okPlans, okStatus, malibuPass, malibuStats] = await Promise.all([
    readDoc(
      hasLocalRelay ? [() => viaProxy(RP_PASS), () => viaJina(RP_PASS)] : [() => viaJina(RP_PASS)],
    ),
    readDoc(hasLocalRelay ? [() => viaProxy(RP_VS), () => viaJina(RP_VS)] : [() => viaJina(RP_VS)]),
    readDoc(
      hasLocalRelay
        ? [() => viaProxy(OK_PLANS), () => viaJina(OK_PLANS)]
        : [() => viaJina(OK_PLANS)],
    ),
    readDoc(
      hasLocalRelay
        ? [() => viaProxy(OK_STATUS), () => viaJina(OK_STATUS)]
        : [() => viaJina(OK_STATUS)],
    ),
    readDoc([
      () => readMalibuDirect(MALIBU_PASSES, "text/html"),
      ...(hasLocalRelay ? [() => viaProxy(MALIBU_PASSES)] : []),
      () => viaJina(MALIBU_PASSES),
    ]),
    readDoc([
      ...(hasLocalRelay ? [() => viaProxy(MALIBU_STATS)] : []),
      () => viaJina(MALIBU_STATS),
    ]),
  ]);
  return {
    ...parseVendorDocs(vercel, pass, vs),
    openkodo: parseOpenKodoDocs(okPlans, okStatus),
    malibu: parseMalibuDocs(malibuPass, malibuStats),
  };
};

const setText = (key: string, text: string) => {
  document.querySelectorAll<HTMLElement>(`[data-bind="${key}"]`).forEach((el) => {
    el.textContent = text;
  });
};

const applyFacts = (facts: HomepageFacts) => {
  const v = facts.vercel;
  const r = facts.routerplus;
  const ok = facts.openkodo;
  const m = facts.malibu;
  const max = Math.max(v.peakValue, r.peakValue, ok.peakValue, m.peakValue);

  setText("checked", checkedLabel(new Date()));
  setText("vercel-peak", usdLabel(v.peakValue));
  setText("vercel-offpeak", usdLabel(v.offPeakValue));
  setText(
    "vercel-5h",
    Math.round(v.fiveHourPct * 100) + "% (" + usdLabel(v.peakValue * v.fiveHourPct) + " peak)",
  );
  setText("vercel-5h-usd", usdLabel(v.peakValue * v.fiveHourPct));
  setText("vercel-avail", "Open");
  setText("routerplus-peak", usdLabel(r.peakValue));
  setText("routerplus-offpeak", usdLabel(r.offPeakValue));
  setText("routerplus-avail", r.paused ? "Paused" : "Open");
  setText("rate-off-input", rateLabel(v.ratesOffPeak.input));
  setText("rate-off-cached", rateLabel(v.ratesOffPeak.cached));
  setText("rate-off-output", rateLabel(v.ratesOffPeak.output));
  setText("rate-peak-input", rateLabel(v.ratesPeak.input));
  setText("rate-peak-cached", rateLabel(v.ratesPeak.cached));
  setText("rate-peak-output", rateLabel(v.ratesPeak.output));
  setText("openkodo-price", priceLabel(ok.price));
  setText("openkodo-peak", usdLabel(ok.peakValue));
  setText("openkodo-5h", usdLabel(ok.fiveHourPeakValue));
  setText("openkodo-7d", usdLabel(ok.sevenDayPeakValue));
  setText("openkodo-avail", "Open");
  setText("openkodo-ttft", String(ok.status.ttftSeconds));
  setText("openkodo-tps", String(ok.status.throughputTps));
  setText("openkodo-uptime", ok.status.uptime30dPct + "%");
  setText("openkodo-incidents", String(ok.status.incidents90d));
  setText("malibu-price", priceLabel(m.price));
  setText("malibu-peak", usdLabel(m.peakValue));
  setText("malibu-offpeak", usdLabel(m.offPeakValue));
  setText("malibu-avail", m.soldOut ? "Waitlist" : "Open");
  setText("malibu-daily-pct", Math.round(m.dailyPct * 100) + "%");
  setText("malibu-daily", usdLabel(m.peakValue * m.dailyPct));
  setText("malibu-ttft", String(m.ttftSeconds));
  setText("malibu-ttft-p95", String(m.ttftP95Seconds));
  setText("malibu-tps", String(m.throughputTps));
  setText("malibu-uptime", m.uptime24hPct + "%");
  setText("malibu-cache", m.cacheHitRatePct + "%");
  setText("malibu-samples", String(m.sampleCount24h));

  document.querySelectorAll<HTMLElement>("[data-bind-width]").forEach((el) => {
    const value =
      el.dataset.bindWidth === "vercel"
        ? v.peakValue
        : el.dataset.bindWidth === "routerplus"
          ? r.peakValue
          : el.dataset.bindWidth === "malibu"
            ? m.peakValue
            : ok.peakValue;
    el.style.width = ((value / max) * 100).toFixed(1) + "%";
  });

  // Keep the draggable peak-hours readout on the refreshed rates.
  currentRates = { peak: v.ratesPeak, off: v.ratesOffPeak };
  renderClock();

  window.dispatchEvent(
    new CustomEvent("passlens:figures", {
      detail: {
        peak: v.ratesPeak,
        off: v.ratesOffPeak,
        vercelLimit: v.offPeakValue,
        routerplusLimit: r.peakValue,
        openkodoLimit: ok.peakValue,
        malibuLimit: m.peakValue,
      },
    }),
  );
};

const refreshBtn = document.querySelector<HTMLButtonElement>("[data-refresh]");

const notify = (detail: { title: string; description?: string; type: string }) => {
  window.dispatchEvent(new CustomEvent("passlens:toast", { detail }));
};

const setBusy = (busy: boolean) => {
  if (!refreshBtn) return;
  refreshBtn.classList.toggle("is-loading", busy);
  refreshBtn.setAttribute("aria-busy", busy ? "true" : "false");
  refreshBtn.disabled = busy;
};

const markRefreshed = () => {
  try {
    localStorage.setItem(STATUS_KEY, String(Date.now()));
  } catch {}
};

const runRefresh = async (manual: boolean) => {
  if (manual) setBusy(true);
  try {
    const facts = await fetchFacts();
    applyFacts(facts);
    markRefreshed();
    if (manual) {
      notify({
        title: "Figures updated",
        description: "Checked " + checkedLabel(new Date()) + " from the vendor docs.",
        type: "success",
      });
    }
  } catch (err) {
    if (manual) {
      notify({
        title: "Refresh failed",
        description:
          (err instanceof Error ? err.message : "read failed") +
          ". Try again, or run bun run update.",
        type: "error",
      });
    }
  } finally {
    if (manual) setBusy(false);
  }
};

refreshBtn?.addEventListener("click", () => void runRefresh(true));

// One silent check per visit, throttled to ten minutes. No toast on success.
if (location.protocol === "http:" || location.protocol === "https:") {
  let last = 0;
  try {
    last = Number(localStorage.getItem(STATUS_KEY) || 0);
  } catch {}
  if (Date.now() - last > THROTTLE_MS) void runRefresh(false);
}
