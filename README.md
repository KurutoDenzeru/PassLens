![Kodeverse](public/og.jpg)

🌐 Dynamic comparison of the $5 Vercel Token Pass and RouterPlus Pass for DeepSeek V4.1 Flash 1214, powered by Astro, TypeScript, React, and Bun.

[![Live site](https://shieldcn.dev/badge/live-kode--verse.netlify.app-ad4f2d.svg?variant=branded&size=xs&logo=netlify)](https://kode-verse.netlify.app/)
[![Astro](https://shieldcn.dev/badge/Astro-7-ff5d01.svg?variant=branded&size=xs&logo=astro)](https://astro.build/)
[![TypeScript](https://shieldcn.dev/badge/TypeScript-strict-3178c6.svg?variant=branded&size=xs&logo=typescript)](https://www.typescriptlang.org/)
[![License: MIT](https://shieldcn.dev/badge/license-MIT-2563eb.svg?variant=branded&size=xs&logo=opensourceinitiative)](LICENSE)

## ☁️ Deploy your own

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/KurutoDenzeru/Kodeverse)
[![Deploy with Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/KurutoDenzeru/Kodeverse)

Set `SITE_URL` at build time to override the default canonical URL of
`https://kode-verse.netlify.app`.

## ✨ Features

- **Pass comparison** — Side-by-side table for Vercel Token Pass and RouterPlus Pass on DeepSeek V4.1 Flash 1214.
- **Peak and off-peak rates** — Draggable 24-hour bar and rate table for both billing bases.
- **Pareto frontier** — Allowance comparison across pass sizes and limits.
- **Monthly calculator** — Set a token volume and compare coverage across both passes.
- **Speed, cache and quantization** — TTFT, throughput, cache hit rate, precision, and hosting rows.
- **Dynamic figures** — Refresh from the vendor docs through the read relay, with a changelog dialog.
- **Responsive design** — Floating dock navigation, dark and light themes, compact on mobile.
- **Accessible UI** — Keyboard focus, ARIA labels, reduced-motion support, and semantic headings.
- **SEO ready** — Canonical tags, Open Graph and Twitter cards, manifest, sitemap, robots, and JSON-LD.
- **Open Source** — MIT licensed; customize and deploy your own version freely.

## 🧱 Tech Stack

- [Astro](https://astro.build/): Static site generator for fast, content-focused pages.
- [React](https://react.dev/): Interactive comparison components and filters.
- [TypeScript](https://www.typescriptlang.org/): Strongly typed source and vendor parsers.
- [Tailwind CSS](https://tailwindcss.com/): Utility styles for UI components.
- [Base UI](https://base-ui.com/): Accessible primitives for sliders, dialogs, and menus.
- [Oxc](https://oxc.rs/): Linting and formatting through Oxlint and Oxfmt.
- [Vitest](https://vitest.dev/): Unit tests for parsers, compare math, and refreshes.
- [Bun](https://bun.sh/): Package manager and script runner.

## 🚀 Getting Started

Clone the repo, install deps, and boot the dev server:

```bash
git clone https://github.com/KurutoDenzeru/Kodeverse.git
cd Kodeverse
bun install
bun run dev
```

Open [http://localhost:4321](http://localhost:4321) to view the app. Refresh
works in dev through the read relay mounted by `astro.config.mjs`.

## 📦 Build for Production

```bash
bun run build
bun run serve
```

`bun run serve` hosts `dist/` and the read relay at http://127.0.0.1:8787.
`bun run update` reads the vendor pages and rewrites `src/data/deepseek.json`.
`bun run verify` checks the built site, and `bun run smoke` runs the browser
smoke against a running server.

## ✅ Quality Checks

Run the checks before opening a pull request:

```bash
bun run check
bun run typecheck
bun run test
```

Use `bun run lint:fix` and `bun run fmt` to apply supported fixes.

## 📊 The comparison

- Vercel Token Pass costs $5/month for a $100 allowance on DeepSeek V4.1 Flash 1214.
- RouterPlus Pass costs $5/month for a $125 allowance on the same model.
- Each pass counts usage on its own rate basis, shown in the pass table.
- Vercel bills off-peak rates 24/7 and serves the model through Wafer.
- RouterPlus bills peak rates all day and uses native FP8 weights with FP4 routed experts.
- Peak hours are Monday to Friday, 01:00 to 04:00 and 06:00 to 10:00 UTC.
- Chinese public holidays count as off-peak for DeepSeek list rates.
- Every figure in the page is stamped with the date it was read.

## 🗂️ Project Structure

```text
src/
  components/               # Page sections, calculator, chart, toast host
  data/                     # deepseek.json vendor snapshot
  layouts/                  # Head metadata, SEO tags, JSON-LD
  lib/                      # Compare math, parsers, refresh, changelog
  pages/                    # Homepage, robots, sitemap
public/
  assets/                   # Design-taste CSS, JS, and brand icons
  styles/                   # Page styles
  og.jpg                    # 1200x630 Open Graph image
  favicon.svg               # Site icon
scripts/                    # Update, verify, smoke, serve, read relay
vendor/                     # Cached vendor page snapshots
```

## 🤝🏻 Contributing

Contributions are always welcome, whether you’re fixing bugs, improving docs, or shipping new features that make the project better for everyone.

Check out [CONTRIBUTING.md](CONTRIBUTING.md) to learn how to get started and follow the recommended workflow.

## ⚖️ License

This project is released under the MIT License, giving you the freedom to use, modify, and distribute the code with minimal restrictions.

For the full legal text, see the [MIT](LICENSE) file.
