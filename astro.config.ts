import react from "@astrojs/react";
import type { AstroIntegration } from "astro";
import { defineConfig } from "astro/config";

import { handleReadRoute } from "./scripts/read-proxy.ts";

const DEFAULT_SITE = "https://passlens.netlify.app";

const readProxy: AstroIntegration = {
  name: "vendor-read-proxy",
  hooks: {
    "astro:server:setup": ({ server }) => {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? "/", "http://127.0.0.1");
        if (handleReadRoute(req, res, url)) return;
        next();
      });
    },
  },
};

// The site's own absolute url. Set SITE_URL before `bun run build` to override
// the known Netlify domain; the head, JSON-LD, sitemap and robots follow it.
export default defineConfig({
  site: process.env.SITE_URL ?? DEFAULT_SITE,
  integrations: [react(), readProxy],
});
