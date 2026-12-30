// Loopback-only read relay for the vendor docs and JSON endpoints the page
// reads. RouterPlus, OpenKodo and Malibu stats send no CORS header, so the
// refresh button asks this same-origin route when served by astro dev or scripts/serve.ts.
// Fixed to an allow list: the route is never a general proxy.
import type { IncomingMessage, ServerResponse } from "node:http";

const ALLOWED = new Map<string, { accept: string; type: string }>([
  [
    "https://vercel.com/docs/ai-gateway/token-pass",
    { accept: "text/markdown", type: "text/markdown; charset=utf-8" },
  ],
  [
    "https://routerplus.com/deepseek-pass/",
    { accept: "text/markdown", type: "text/markdown; charset=utf-8" },
  ],
  [
    "https://routerplus.com/deepseek-pass/vs-vercel-token-pass/",
    { accept: "text/markdown", type: "text/markdown; charset=utf-8" },
  ],
  [
    "https://openkodo.ai/api/public/plans",
    { accept: "application/json", type: "application/json; charset=utf-8" },
  ],
  [
    "https://openkodo.ai/api/public/status",
    { accept: "application/json", type: "application/json; charset=utf-8" },
  ],
  ["https://malibu.tech/passes/", { accept: "text/html", type: "text/html; charset=utf-8" }],
  [
    "https://api.malibu.tech/v1/stats/models",
    { accept: "application/json", type: "application/json; charset=utf-8" },
  ],
]);
const MAX_BYTES = 600_000;
const TIMEOUT_MS = 15_000;

/** Answers an /api/raw request. Returns true when it handled the route. */
export function handleReadRoute(req: IncomingMessage, res: ServerResponse, url: URL): boolean {
  if (url.pathname !== "/api/raw") return false;
  const send = (status: number, body: string, type = "text/plain; charset=utf-8") => {
    res.writeHead(status, { "content-type": type, "cache-control": "no-store" });
    res.end(body);
  };
  if (req.method !== "GET") return (send(405, "method not allowed"), true);
  const target = url.searchParams.get("url") ?? "";
  const allowed = ALLOWED.get(target);
  if (!allowed) return (send(403, "url not on the allow list"), true);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  fetch(target, { headers: { Accept: allowed.accept }, signal: controller.signal })
    .then(async (upstream) => {
      if (!upstream.ok) return send(502, "upstream answered " + upstream.status);
      const body = await upstream.text();
      if (body.length > MAX_BYTES) return send(502, "upstream reply too large");
      send(200, body, allowed.type);
    })
    .catch(() => send(502, "upstream could not be read"))
    .finally(() => clearTimeout(timer));
  return true;
}
