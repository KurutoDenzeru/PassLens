![PassLens](./docs/banner.webp)

🌐 Dynamic comparison of RouterPlus Pass, Vercel Token Pass, OpenKodo Lite, and Malibu Pass for DeepSeek V4.1 Flash, powered by Astro, TypeScript, React, and Bun.

[![Astro](https://shieldcn.dev/badge/Astro-7-ff5d01.svg?variant=branded&size=xs&logo=astro)](https://astro.build/)
[![TypeScript](https://shieldcn.dev/badge/TypeScript-strict-3178c6.svg?variant=branded&size=xs&logo=typescript)](https://www.typescriptlang.org/)
[![License: MIT](https://shieldcn.dev/badge/license-MIT-2563eb.svg?variant=branded&size=xs&logo=opensourceinitiative)](LICENSE)

## ☁️ Deploy your own

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/KurutoDenzeru/PassLens)
[![Deploy with Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/KurutoDenzeru/PassLens)

Set `SITE_URL` at build time to override the default canonical URL of
`https://passlens.netlify.app`.

## 🚀 Getting Started

Clone the repo, install deps, and boot the dev server:

```bash
git clone https://github.com/KurutoDenzeru/PassLens.git
cd PassLens
bun install
bun run dev
```

Open [http://localhost:4321](http://localhost:4321) to view the app. Refresh
works in dev through the read relay mounted by `astro.config.ts`.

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

The page compares only the four $5 passes.

- RouterPlus Pass costs $5/month for a $125 allowance on DeepSeek V4.1 Flash, with 5 concurrent requests.
- Vercel Token Pass costs $5/month for a $100 allowance on the same model.
- OpenKodo Lite costs $4.9/month for a $40 DeepSeek allowance, with 10% per 5h and 25% per 7d caps.
- Malibu Pass costs $4.99/month for a $125 DeepSeek allowance, with 3 concurrent requests, 30 requests a minute, and a 20% per 24h cap. Round 1 is sold out and Round 2 has a waitlist.
- Each pass counts usage on its own rate basis, shown in the pass table.
- RouterPlus bills peak rates all day and uses native FP8 weights with FP4 routed experts.
- Vercel bills off-peak rates 24/7 and serves the model through Wafer.
- OpenKodo bills DeepSeek list rates, so off-peak hours double the tokens its $40 buys.
- OpenKodo Lite also serves GLM 5.3, Kimi K3.2 Flash, and Hunyuan from the same $40 cap.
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
  assets/icons/             # Brand icons and credits
  styles/                   # Base tokens and page styles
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
