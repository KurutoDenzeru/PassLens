// Loopback-only read relay for the three vendor doc URLs the page reads.
// RouterPlus sends no CORS header, so the refresh button asks this same-origin
// route when the page is served by astro dev or scripts/serve.mjs. Fixed to an
// allow list: the route is never a general proxy.

const ALLOWED = new Map([
  ["https://vercel.com/docs/ai-gateway/token-pass", "text/markdown"],
  ["https://routerplus.com/deepseek-pass/", "text/markdown"],
  ["https://routerplus.com/deepseek-pass/vs-vercel-token-pass/", "text/markdown"],
]);
const MAX_BYTES = 600_000;
const TIMEOUT_MS = 15_000;

/** Answers an /api/raw request. Returns true when it handled the route. */
export function handleReadRoute(req, res, url) {
  if (url.pathname !== "/api/raw") return false;
  const send = (status, body, type = "text/plain; charset=utf-8") => {
    res.writeHead(status, { "content-type": type, "cache-control": "no-store" });
    res.end(body);
  };
  if (req.method !== "GET") return (send(405, "method not allowed"), true);
  const target = url.searchParams.get("url") || "";
  const accept = ALLOWED.get(target);
  if (!accept) return (send(403, "url not on the allow list"), true);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  fetch(target, { headers: { Accept: accept }, signal: controller.signal })
    .then(async (upstream) => {
      if (!upstream.ok) return send(502, "upstream answered " + upstream.status);
      const body = await upstream.text();
      if (body.length > MAX_BYTES) return send(502, "upstream reply too large");
      send(200, body, "text/markdown; charset=utf-8");
    })
    .catch(() => send(502, "upstream could not be read"))
    .finally(() => clearTimeout(timer));
  return true;
}
