# Kodeverse: two $5 passes, one DeepSeek model

Vercel Token Pass and RouterPlus Pass compared for DeepSeek V4.1 Flash 1214.
Both cost $5 a month. The figures live in `src/data/deepseek.json` and can be
re-read from the vendor docs at build time or from the page itself.

## The question

Same price, same model. Do the two passes give the same usable allowance,
and if not, which one gives more?

## The short answer

- RouterPlus gives $125 of DeepSeek usage at peak rates. Vercel gives up to
  $100. The gap is $25 a month.
- Vercel caps a fixed 5-hour window at 20% of the month, $20 of peak value.
  RouterPlus publishes no 5-hour or weekly cap.
- Vercel bills DeepSeek at off-peak rates 24/7, so its $50 of off-peak value
  is $100 at peak rates. Both months are stated at peak rates here.
- Vercel is open to new buyers. New $5, $10 and $50 RouterPlus passes are
  paused for capacity; existing passes keep working and renew.
- Speed: Vercel's Wafer provider page lists 0.8 s latency and 185 tok/s for
  this model. RouterPlus claims a first token under 2 s; a Pass Max test
  measured about 290 tok/s.
- Cache hit rate: Vercel AI Gateway measures 96.5% on the Wafer route.
  RouterPlus publishes no cache hit rate; its cached input is $0.006 against
  $0.30 input, 98% less at peak.

## Dynamic figures

Three vendor documents are read, parsed and validated in `src/lib/vendor.ts`:

- `https://vercel.com/docs/ai-gateway/token-pass` (markdown)
- `https://routerplus.com/deepseek-pass/` (markdown)
- `https://routerplus.com/deepseek-pass/vs-vercel-token-pass/` (markdown)

- `bun run update` fetches all three, parses them and rewrites
  `src/data/deepseek.json`. Any shape change throws before writing.
- The dock's **Refresh figures** icon does the same read live, spins while
  reading, and updates the figures, calculator and checked date. Feedback
  comes as a shadcn/ui Base UI toast. A visit runs one silent check,
  throttled to ten minutes.
- RouterPlus sends no CORS header, so locally the live read goes through the
  loopback-only relay `scripts/read-proxy.mjs` (`/api/raw?url=...`, fixed
  allow list), mounted by both `astro dev` and `scripts/serve.mjs`. On a
  static host it falls back to the public CORS text relay `r.jina.ai`, and
  the parser accepts both markdown shapes. A refresh fails closed if no
  reader answers.
- `vendor/` holds the saved vendor markdown the unit tests parse, including
  the text-relay shape.

## Design

Built with the design-taste-frontend kit (`public/assets`): software page,
half/half split hero with entrance and bar animations, Apple-style floating dock at the top with the site title, icon buttons and tooltips, compact sections,
Newsreader serif display over Geist text, warm ivory ground, rust accent,
light and dark themes with a persisted toggle, real brand icons (Vercel,
DeepSeek, Moonshot AI, Z.ai by Gil Barbara, CC0; AWS; RouterPlus favicon),
shadow-xs outlines, a live UTC
peak/off-peak clock, and a draggable 24-hour peak strip with a reset button.
Dragging updates the table's DeepSeek API column and clock state, and both
follow live vendor refreshes. Redundant decision and FAQ sections were removed.
The calculator card sits left and its copy right on desktop. The footer links
GitHub, Instagram and LinkedIn. SEO: canonical, Open Graph and Twitter cards
with a 1200x630 `og.jpg`, manifest, JSON-LD Organization/WebSite/WebPage/
ItemList/Dataset, robots.txt and sitemap.xml on the default site URL.

## Layout

```
src/
  data/deepseek.json     the baked figures, written by scripts/update.ts
  lib/deepseek.ts        pure comparison rules and cost math
  lib/vendor.ts          vendor markdown parsers, validation, UTC peak state
  components/Calculator.tsx  month calculator island (React)
  components/ParetoChart.astro  Pareto frontier of price against value per dollar
  components/ui/slider.tsx   shadcn/ui Base UI slider recipe, kit styling
  lib/*.test.ts          unit tests over the rules and the parsers
  pages/index.astro      the page, live clock, theme toggle and refresh script
  layouts/main.astro     head, fonts, JSON-LD, theme bootstrap, palette tokens
public/
  assets/                design-taste kit (system, layout, motion, moments) + icons
  styles/page.css        page styles, compact rhythm and slider styling
scripts/
  update.ts              re-read vendor docs, rewrite src/data/deepseek.json
  read-proxy.mjs         loopback-only /api/raw relay for the live refresh
  serve.mjs              serve dist/ at http://127.0.0.1:8787 with the relay
vendor/                  saved vendor docs used by the parser tests
```

## Commands

```
bun install
bun run update      # re-read the vendor docs and rewrite the baked figures
bun run build       # static build to dist/
bun run serve       # http://127.0.0.1:8787, with the read relay
bun run dev         # astro dev, with the same read relay
bun run lint        # oxlint
bun run fmt         # oxfmt
bun run check       # lint + fmt:check
bun run typecheck   # astro check
bun run test        # vitest, the unit gate
```

## Known limits

- Vercel's allowance is shared across nine featured models, so DeepSeek use
  that draws on other models reduces the DeepSeek month.
- Chinese public holidays are off-peak for DeepSeek, and the live clock
  cannot know them; the page states that they are excepted.
- RouterPlus request limits and overage rates are read from the pass page;
  Vercel publishes no concurrency or RPM figure, so those show as not
  published.
- On a static host the live refresh uses the public `r.jina.ai` text relay;
  if that is unreachable it fails closed, and `bun run update` refreshes the
  baked figures instead.
