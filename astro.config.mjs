// @ts-check
import react from "@astrojs/react";
import { defineConfig } from "astro/config";

const DEFAULT_SITE = "https://kode-verse.netlify.app";

// The site's own absolute url. Set SITE_URL before `bun run build` to override
// the known Netlify domain; the head, JSON-LD, sitemap and robots follow it.
export default defineConfig({
  site: process.env.SITE_URL ?? DEFAULT_SITE,
  integrations: [react()],
});
