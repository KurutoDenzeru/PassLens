---
title: Vercel Token Pass
description: Vercel Token Pass gives teams a monthly allowance for featured open-weight models through AI Gateway, starting at $5 per month with zero data retention.
url: "https://vercel.com/docs/ai-gateway/token-pass"
docs_index: /llms.txt
lastUpdated: 2026-12-17
navTitle: "Token Pass"
type: overview
related:
  - /docs/plans/pro
  - /docs/plans/hobby
  - /docs/ai-gateway
  - /docs/ai-sdk
  - /docs/ai-gateway/token-pass/billing
install_vercel_plugin: npx plugins add vercel/vercel-plugin
search_with_vercel_cli: "npx vercel@latest docs search \"<query>\""
search_kb_with_vercel_cli: "npx vercel@latest kb search \"<query>\""
---

> For an index of all documentation, see [/llms.txt](/llms.txt).

> Token Pass is available on [Pro](/docs/plans/pro) and [Hobby](/docs/plans/hobby) plans

Token Pass is a monthly subscription from Vercel for [featured open-weight models](#featured-models-and-providers) through [AI Gateway](/docs/ai-gateway), available in two tiers: **Token Pass** ($5 per team per month) and **Token Pass Plus** ($20 per team per month).

Each tier gives your team one shared monthly allowance across all featured models, covering up to $100 in list-price usage on Token Pass and up to $200 on Token Pass Plus depending on the models you use. You can use Token Pass in any coding agent or application connected to AI Gateway, including fx, Pi, Cline, Command Code, and apps built with the [AI SDK](/docs/ai-sdk).

Token Pass includes **zero data retention (ZDR)**, so AI Gateway and the featured provider don't retain your prompts or outputs.

## At a glance

| Item                | Details                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tiers and price     | **Token Pass**: $5 per team per month. **Token Pass Plus**: $20 per team per month                                                                                                                                                                                                                                                                                                               |
| Monthly usage value | One shared monthly allowance across all featured models (not a separate allowance per model), covering up to $100 in list-price usage on Token Pass ($5 per month) and twice the included usage per model (up to $200 in list-price usage) on Token Pass Plus ($20 per month). How much of your shared allowance each request uses depends on the model's list price and tier rate               |
| 5-hour window limit | **Token Pass**: fixed 5-hour window capped at 20% of your monthly allowance across all featured models, starting on your first request when no window is active. **Token Pass Plus**: no 5-hour windows                                                                                                                                                                                          |
| Featured models     | Kimi K3 (`moonshotai/kimi-k3`), Kimi K3.1 Pro (`moonshotai/kimi-k3.1-pro`), GLM 5.3 (`zai/glm-5.3`), GLM 5.3 Flash (`zai/glm-5.3-flash`), GLM 5.4 (`zai/glm-5.4`), DeepSeek V4.1 Flash (`deepseek/deepseek-v4.1-flash`), DeepSeek V4.1 Flash 1017 (`deepseek/deepseek-v4.1-flash-1017`), DeepSeek V4.1 Flash 1214 (`deepseek/deepseek-v4.1-flash-1214`), and Amazon Ergo 1.0 (`amazon/ergo-1.0`) |
| Provider            | Vercel Token Pass (`token-pass`), currently served by Wafer                                                                                                                                                                                                                                                                                                                                      |
| Authentication      | Any AI Gateway credential works, including a standard API key, an OIDC token, and signing in with your Vercel account. Token Pass-scoped keys are optional and only work with featured models                                                                                                                                                                                                    |
| Data handling       | Zero data retention. Prompts aren't used for training                                                                                                                                                                                                                                                                                                                                            |
| Allowance expiry    | End of each billing period. Unused allowance doesn't roll over                                                                                                                                                                                                                                                                                                                                   |
| When a limit is hit | Standard API keys and OIDC tokens fall back to your AI Gateway credits. Token Pass-scoped keys fail with a `429` until your 5-hour window resets, or a `403` until your next billing period when your monthly allowance is used up                                                                                                                                                               |
| Eligibility         | Hobby and Pro teams                                                                                                                                                                                                                                                                                                                                                                              |

## Plans and multipliers

Token Pass comes in two monthly tiers, both available on Hobby and Pro teams:

| Feature             | Token Pass ($5/month)                                                                                              | Token Pass Plus ($20/month)                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Included usage      | One shared monthly allowance across all featured models, covering up to $100 in list-price usage (varies by model) | Twice the included usage per model compared to Token Pass ($5/month), covering up to $200 in list-price usage |
| 5-hour window limit | Fixed 5-hour window capped at 20% of your monthly allowance across all featured models, starting on first request  | No 5-hour windows                                                                                             |
| Data handling       | Zero data retention                                                                                                | Zero data retention                                                                                           |

Each featured-model request counts toward your monthly allowance based on the model's [list price](#list-price) and its tier multiplier. In the Token Pass tab, you see the percentage of your monthly allowance used. Equivalent list-price usage by model and tier:

| Model                                       | Token Pass ($5/month)                | Token Pass Plus ($20/month)           |
| ------------------------------------------- | ------------------------------------ | ------------------------------------- |
| GLM 5.3                                     | $100                                 | $200                                  |
| DeepSeek V4.1 Flash (including 1017 / 1214) | $50 off-peak ($100 at on-peak rates) | $100 off-peak ($200 at on-peak rates) |
| GLM 5.4                                     | $75                                  | $150                                  |
| Kimi K3 / Kimi K3.1 Pro                     | $25                                  | $50                                   |
| Amazon Ergo 1.0                             | $25                                  | $50                                   |
| GLM 5.3 Flash                               | $25                                  | $50                                   |

Your plan includes one monthly allowance shared across all featured models. The amounts in the table show what that same allowance covers when you spend it on that model.

Token Pass bills DeepSeek V4.1 Flash (including the 1017 and 1214 snapshots) at DeepSeek's flat off-peak list price, 24/7, with no surge pricing. DeepSeek's direct API charges that same off-peak rate most of the time but doubles it during weekday on-peak hours (Monday to Friday, 01:00 to 04:00 and 06:00 to 10:00 UTC, excluding Chinese public holidays). Because Token Pass never applies the 2x on-peak multiplier, the same monthly allowance covers more usage when you compare it against DeepSeek's on-peak rates. On Token Pass ($5/month), the allowance covers $50 (10x) of off-peak list-price usage, which is equivalent to $100 (20x) measured at on-peak rates. On Token Pass Plus ($20/month), it covers $100 (5x) off-peak, equivalent to $200 (10x) at on-peak rates. The other featured models have no peak pricing, so their values are the same at all hours.

## Who can subscribe

Hobby and Pro teams can subscribe from the [Token Pass tab](/d?to=%2F%5Bteam%5D%2F%7E%2Fai-gateway%2Ftoken-pass%3Fsource%3Dtoken_pass_docs\&title=Go+to+Token+Pass) in AI Gateway.

Enterprise teams can't subscribe to Token Pass. Team owners and members with permission to manage billing can subscribe and cancel.

## How it works

On Pro, Vercel prorates your first Token Pass charge and allowance for the days left in your Pro billing period. On Hobby, you pay the full monthly price and get the full allowance on the day you subscribe. Your allowance resets at the start of each new [billing period](/docs/ai-gateway/token-pass/billing).

You can connect coding agents and applications with any AI Gateway credential, including an existing standard API key, a deployment's OIDC token, or signing in with your Vercel account.

While your team has Token Pass allowance remaining, AI Gateway promotes the `token-pass` provider to the front of the provider chain for featured models by default, unless your request's provider routing options exclude `token-pass`. Each featured-model request counts toward your monthly allowance based on the model's [list price](#list-price) and its tier multiplier, and the Token Pass tab shows the percentage of your monthly allowance used. Requests for non-featured models continue using the same standard credential and bill your AI Gateway credits as usual.

On **Token Pass** ($5 per month), usage is paced by a fixed 5-hour window that starts on your first featured-model request when no window is active. Each 5-hour window allows up to 20% of your monthly plan allowance to be withdrawn, regardless of which featured models you use. After 5 hours, the window resets and your next featured-model request starts a new window. **Token Pass Plus** ($20 per month) has no 5-hour limit.

When your monthly allowance runs out, you reach your 5-hour window limit on Token Pass, or the Token Pass provider returns an error, requests authenticated with a standard credential fall back to the normal provider chain and bill your AI Gateway credits at the serving provider's rates. To cap spend strictly at your Token Pass allowance with no fallback, turn on **Restrict to Token Pass only** under **Advanced Configuration** when you [create an API key](/docs/ai-gateway/authentication-and-byok/api-keys#create-a-key). Read [Token Pass models and routing](/docs/ai-gateway/token-pass/models-and-routing) for full routing, failover, and error behavior.

## Featured models and providers

Token Pass credit covers these models:

| Model                    | Model ID                            |
| ------------------------ | ----------------------------------- |
| Kimi K3                  | `moonshotai/kimi-k3`                |
| Kimi K3.1 Pro            | `moonshotai/kimi-k3.1-pro`          |
| GLM 5.3                  | `zai/glm-5.3`                       |
| GLM 5.3 Flash            | `zai/glm-5.3-flash`                 |
| GLM 5.4                  | `zai/glm-5.4`                       |
| DeepSeek V4.1 Flash      | `deepseek/deepseek-v4.1-flash`      |
| DeepSeek V4.1 Flash 1017 | `deepseek/deepseek-v4.1-flash-1017` |
| DeepSeek V4.1 Flash 1214 | `deepseek/deepseek-v4.1-flash-1214` |
| Amazon Ergo 1.0          | `amazon/ergo-1.0`                   |

Use `deepseek/deepseek-v4.1-flash` to follow the latest DeepSeek V4.1 Flash release. It currently routes to the December 14 snapshot. To keep using a specific snapshot, choose `deepseek/deepseek-v4.1-flash-1214` for December 14 or `deepseek/deepseek-v4.1-flash-1017` for October 17.

To [check which provider served a request](/docs/ai-gateway/token-pass/models-and-routing#check-which-provider-served-a-request), open **Observability** in AI Gateway and look for **Vercel Token Pass** (`token-pass`).

Token Pass currently serves its models through Wafer, a Non-Vercel Service, and follows Wafer's terms and conditions listed in the [Notices and License Information](/legal/notices-and-license-information).

### List price

AI Gateway measures each featured-model request against these list prices (the model provider's own API rates) and applies the model's tier multiplier from [Plans and multipliers](#plans-and-multipliers) to calculate how much of your monthly allowance the request uses. List prices in USD per 1 million tokens:

| Model                    | Input | Cached input | Output |
| ------------------------ | ----- | ------------ | ------ |
| Kimi K3                  | $3.00 | $0.30        | $15.00 |
| Kimi K3.1 Pro            | $2.00 | $0.20        | $10.00 |
| GLM 5.3                  | $1.40 | $0.26        | $4.40  |
| GLM 5.3 Flash            | $0.15 | $0.03        | $0.50  |
| GLM 5.4                  | $1.20 | $0.22        | $4.00  |
| DeepSeek V4.1 Flash      | $0.15 | $0.003       | $0.60  |
| DeepSeek V4.1 Flash 1017 | $0.15 | $0.003       | $0.60  |
| DeepSeek V4.1 Flash 1214 | $0.15 | $0.003       | $0.60  |
| Amazon Ergo 1.0          | $1.00 | $0.03        | $3.00  |

The DeepSeek V4.1 Flash list prices shown (including the 1017 and 1214 snapshots) are DeepSeek's off-peak rates. Token Pass bills these flat off-peak rates 24/7 with no surge pricing. DeepSeek's [direct API](https://api-docs.deepseek.com/quick_start/pricing) doubles these rates during weekday on-peak hours (Monday to Friday, 01:00 to 04:00 and 06:00 to 10:00 UTC, excluding Chinese public holidays), charging $0.30 input, $0.006 cached input, and $1.20 output per 1 million tokens. The other featured models have no peak or off-peak pricing.

## Data handling

Token Pass includes [zero data retention](/docs/ai-gateway/security-and-compliance/zdr) (ZDR) even when team-wide ZDR is off. AI Gateway and the Token Pass provider don't retain your prompts or outputs. Neither uses them for training. Token Pass also works if you [disallow prompt training](/docs/ai-gateway/security-and-compliance/disallow-prompt-training).

Token Pass requests can fall back to other providers. To keep fallback requests on providers with zero data retention, turn on team-wide ZDR enforcement in AI Gateway. See [team-wide zero data retention](/docs/ai-gateway/security-and-compliance/zdr#team-wide-zero-data-retention) to learn more.

Vercel waives the team-wide ZDR fee of $0.10 per 1,000 requests for featured models while your Token Pass is active and has credit remaining. The fee applies to other models and to featured models once your credit runs out.

## FAQ

### Is Token Pass connected to AI Gateway?

Yes. Token Pass requests run through AI Gateway, so you can use any coding agent that connects to AI Gateway or build your own agents with the AI SDK. Token Pass credit has a separate balance and only applies to featured models served by the Token Pass provider. Regular [AI Gateway usage](/docs/ai-gateway/pricing) uses your AI Gateway credit balance.

### Which coding agents work with Token Pass?

Token Pass works with any agent that connects to AI Gateway. [Coding and personal agents](/docs/ai-gateway/token-pass/coding-agents) has setup steps for fx, Claude Code, Codex, Cline, OpenCode, and custom AI SDK agents.

### What happens when Token Pass credit runs out?

Behavior depends on your credential type. With a standard AI Gateway API key, an OIDC token, or a Vercel sign-in, featured-model requests fall back to your team's AI Gateway credits at the serving provider's rates without manual key switching, as long as your team has enough AI Gateway credits. With a Token Pass-scoped API key, requests fail with a `429` error until your 5-hour window resets on Token Pass ($5 per month), or a `403` error until your next billing period when your monthly allowance is used up, with no fallback and no charges beyond the pass.

See [Token Pass models and routing](/docs/ai-gateway/token-pass/models-and-routing) for details on credentials, fallback, and routing.

### Do unused Token Pass credits roll over?

No. Unused Token Pass allowance expires at the end of each billing period, and your team receives a fresh monthly allowance when the next billing period starts.

### Is Token Pass per user or per team?

Token Pass is billed per team. All team members, API keys, and OIDC tokens on the team share the same monthly allowance and, on Token Pass ($5 per month), the same 5-hour window limit.

### Can I use Token Pass in apps I deploy to Vercel?

Yes. Use a standard AI Gateway API key or the deployment's OIDC token for automatic fallback. By default, AI Gateway tries Token Pass first for featured models while you have credit. If the provider fails or the balance runs out, your team needs enough AI Gateway credits to pay another eligible provider at its rates.

### Is my Token Pass data retained or used for model training?

No. Token Pass requests have zero data retention, and neither AI Gateway nor the provider trains models on your prompts or outputs. If another provider serves a fallback request, your team's [data handling settings](#data-handling) apply.

### Can the featured Token Pass models or multipliers change?

Yes. Vercel may add, remove, or change the featured models, multipliers, monthly allowances, usage limits, and the providers that serve them. Changes take effect at the start of your next billing period in accordance with Section 10.1 of the [AI Product Terms](/legal/ai-product-terms), except where a third-party provider ceases to make a model available. Check [Featured models and providers](#featured-models-and-providers) and [Plans and multipliers](#plans-and-multipliers) for the current set.

### How do I cancel Token Pass?

In AI Gateway, open **Token Pass**. Under **Billing Settings**, select **Unsubscribe from Token Pass** and confirm. You keep your remaining credit until the end of the current billing period, and Vercel doesn't refund the current period. See [Credits and billing](/docs/ai-gateway/token-pass/billing#cancel).

## Terms

These Token Pass Terms supplement the [AI Product Terms](/legal/ai-product-terms) and control if the two conflict.

1. The featured models and the providers serving them (each, a "Token Pass Provider"), as identified in [Featured models and providers](#featured-models-and-providers), are Non-Vercel Services subject to the applicable provider terms listed in the [Notices and License Information](/legal/notices-and-license-information). Vercel may change the featured models, model multipliers, monthly allowances, the 5-hour window and other usage limits, and the Token Pass Providers. In accordance with Section 10.1 of the AI Product Terms, any such changes take effect at the start of your next billing period, except where a Token Pass Provider ceases to make a Non-Vercel Service available as described in Section 14 of the AI Product Terms.
2. Token Pass credits (referred to in this documentation as your monthly allowance) are Credits under Section 10.2 of the AI Product Terms: they are non-transferable, have no cash value, and are not redeemable for currency. They may only be used for requests to the featured models served by a Token Pass Provider through AI Gateway, and expire at the end of each monthly billing period (overriding the one-year period in Section 10.2). Credits are subject to any applicable 5-hour window limit (on Token Pass ($5 per month), 20% of your monthly allowance per window across all featured models), and applicable AI Gateway surcharges (such as provider or model allowlist, region pinning, headquarters, quota, and reporting tag writes) are debited from your allowance alongside each request's cost.
3. Token Pass is a recurring monthly subscription. It renews automatically each billing period, and Vercel charges the payment method saved on your team until you cancel before the renewal date. Listed prices are in US dollars and exclude applicable taxes, such as sales tax, VAT, or GST. Your allowance is provisioned once payment succeeds, including after any verification your bank requires (such as 3D Secure). Fees are non-refundable except as expressly provided in these Terms (such as the pro-rata refund if Vercel ends Token Pass) or as required by applicable law. Nothing in these Terms limits any refund or cancellation right you have under applicable law.
4. When your monthly allowance is exhausted, you reach a 5-hour window limit, or a Token Pass Provider returns an error, requests authenticated with standard credentials automatically fall back to regular AI Gateway usage billed to your AI Gateway credits (plus standard team-wide ZDR fees, if enabled). Failover providers are not guaranteed to have zero data retention unless team-wide ZDR is enabled. Token Pass does not cover non-featured models, fast variants, or gateway tools.
5. Vercel may end Token Pass at any time, for any reason, with a pro-rata refund of that month's fee.
6. Upgrading from Token Pass ($5 per month) to Token Pass Plus ($20 per month) takes effect immediately. Vercel prorates both the upgrade charge and added monthly allowance based on the days remaining in your current billing period, not on unused credits (crediting the prorated remaining days of Token Pass toward the prorated remaining days of Token Pass Plus), overriding the full-period upgrade charge in Section 10.5 of the AI Product Terms. Downgrading from Token Pass Plus ($20 per month) to Token Pass ($5 per month) takes effect at the end of your current billing period, with no refund for that period.
7. If you cancel Token Pass, cancellation takes effect at the end of the current billing period with no refund, whether your team is on Hobby or Pro. If you schedule an end-of-term downgrade from Pro to Hobby, a renewing Token Pass subscription continues on Hobby unless you also cancel Token Pass. An immediate downgrade from Pro to Hobby, including when you downgrade by merging your team, cancels Token Pass immediately, with no refund for the current billing period.
8. Vercel may cancel Token Pass and remove unused credits, without notice and without a refund, if it reasonably believes Token Pass is being misused, including by creating multiple accounts or teams to bypass usage or 5-hour window limits, or by reselling, pooling, or proxying Token Pass access to third parties, or if the [Acceptable Use Policy](/legal/acceptable-use-policy), the [Vercel Terms of Service](/legal/terms), or the [Fair Use Guidelines](/docs/limits/fair-use-guidelines) have been violated.

## Next steps

- [Getting started with Token Pass](/docs/ai-gateway/token-pass/getting-started): subscribe and send a first request with your existing AI Gateway credential
- [Token Pass examples](/docs/ai-gateway/token-pass/examples): draft webinar emails, write a regression test, or group survey responses by theme
- [Coding and personal agents](/docs/ai-gateway/token-pass/coding-agents): set up fx, Claude Code, Codex, Cline, or OpenCode
- [Models and routing](/docs/ai-gateway/token-pass/models-and-routing): routing, errors, optional Token Pass-scoped keys, and team settings
- [Credits and billing](/docs/ai-gateway/token-pass/billing): proration, resets, cancellation, and downgrades
- [Token Pass use cases](https://vercel.com/i/token-pass-use-cases): credential and model choices for coding agents, contractor keys, deployed agents, client code, and high-volume automation

---

For a semantic overview of all documentation, see [/sitemap.md](/sitemap.md)

For an index of all available documentation, see [/llms.txt](/llms.txt)

For agent-facing discovery, including API and MCP surfaces, see [/agents.md](/agents.md)