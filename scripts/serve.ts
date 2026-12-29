// Local server for the built site. Run: bun run serve (or bun scripts/serve.ts).
// Serves dist/ over http://127.0.0.1 and mounts the loopback read relay
// (/api/raw?url=...) the in-page Refresh button uses for RouterPlus docs.

import { createReadStream, existsSync } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

import { handleReadRoute } from "./read-proxy.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const DIST = join(HERE, "..", "dist");
const argvPort = process.argv.indexOf("--port");
const PORT = Number(argvPort > -1 ? process.argv[argvPort + 1] : process.env.PORT) || 8787;
const HOST = "127.0.0.1";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".md": "text/markdown; charset=utf-8",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
};

function send(
  res: ServerResponse,
  status: number,
  body: string,
  headers: Record<string, string> = {},
): void {
  res.writeHead(status, { "cache-control": "no-store", ...headers });
  res.end(body);
}

const sendFile = (res: ServerResponse, file: string): void => {
  res.writeHead(200, {
    "content-type": TYPES[extname(file)] ?? "application/octet-stream",
    "cache-control": "no-store",
  });
  createReadStream(file).pipe(res);
};

const server = createServer(async (req: IncomingMessage, res: ServerResponse) => {
  const url = new URL(req.url ?? "/", "http://" + HOST + ":" + PORT);
  if (handleReadRoute(req, res, url)) return;
  if (req.method !== "GET" && req.method !== "HEAD") {
    return send(res, 405, "method not allowed", { "content-type": "text/plain" });
  }
  if (!existsSync(DIST)) {
    return send(res, 503, 'No build yet. Run "bun run build" first.', {
      "content-type": "text/plain",
    });
  }
  const rel = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
  const file = join(DIST, rel === "/" || rel === "\\" ? "index.html" : rel);
  if (!file.startsWith(DIST)) {
    return send(res, 403, "forbidden", { "content-type": "text/plain" });
  }
  try {
    const info = await stat(file);
    if (info.isDirectory()) throw new Error("directory");
    if (req.method === "HEAD") {
      res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
      return res.end();
    }
    sendFile(res, file);
  } catch {
    send(res, 404, "not found", { "content-type": "text/plain" });
  }
});

server.on("error", (e: NodeJS.ErrnoException) => {
  if (e.code === "EADDRINUSE") {
    console.error("Port " + PORT + " is already taken. Start this one as:");
    console.error("  bun scripts/serve.ts --port " + (PORT + 1));
    process.exit(1);
  }
  throw e;
});

server.listen(PORT, HOST, () => {
  console.log(
    "site http://" + HOST + ":" + PORT + '/   (serving dist/, build with "bun run build")',
  );
});
