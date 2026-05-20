# Iyzico MCP Server

A Model Context Protocol server exposing Iyzico (Turkish payment processor) to Claude / any MCP client. Lets devs and AI agents create payments, run refunds, query transactions, manage subscriptions, and inspect cards from natural language — without writing Iyzico API boilerplate every time.

## Why this exists

- Iyzico is the dominant Turkish payment processor; thousands of TR e-commerce sites and SaaS apps use it.
- No MCP server exists for it as of 2026-05. English MCPs are Stripe-centric and useless for the Turkish market.
- The Iyzico REST API has a non-obvious HMAC signature scheme that scares devs off. An MCP that abstracts this is a real time-saver.
- Target users: Turkish indie devs, agencies, e-commerce ops teams.

## Stack and conventions

- **Language**: TypeScript (Node 20+). Iyzico's official `iyzipay-node` SDK is well-maintained — use it, don't reimplement HMAC.
- **MCP SDK**: `@modelcontextprotocol/sdk` (latest stable). Use stdio transport.
- **Package manager**: npm (matches MCP examples). Lockfile committed.
- **Output**: ESM, `tsc` build, single binary entry point (`bin/iyzico-mcp.js`) via shebang. Goal: users add it via `claude mcp add iyzico -- npx -y @qwertyvan/iyzico-mcp`.
- **Lint/format**: biome (one tool, fast, no debate). No prettier+eslint stack.
- **Tests**: vitest. Mock Iyzico SDK calls — never hit the real API in unit tests. One integration test that hits Iyzico **sandbox** behind an env flag.

## Repo layout

```
.
├── src/
│   ├── index.ts            # MCP server entry, registers tools
│   ├── client.ts           # iyzipay-node wrapper, reads creds from env
│   ├── tools/              # one file per tool, exports {name, schema, handler}
│   │   ├── createPayment.ts
│   │   ├── refundPayment.ts
│   │   ├── ...
│   ├── schemas.ts          # zod schemas shared across tools
│   └── types.ts            # narrow TS types from iyzipay-node where needed
├── tests/
├── bin/iyzico-mcp.js       # built shebang entry
├── README.md               # English primary, Turkish section below the fold
├── CLAUDE.md               # this file
├── package.json
├── tsconfig.json
└── biome.json
```

## Iyzico credentials and modes

- Reads `IYZICO_API_KEY`, `IYZICO_SECRET_KEY`, `IYZICO_BASE_URL` from env. **Never** accept them as tool arguments — too easy to leak into transcripts.
- `IYZICO_BASE_URL` defaults to `https://sandbox-api.iyzipay.com` (sandbox). Prod is `https://api.iyzipay.com`. The MCP refuses to start if `IYZICO_BASE_URL` looks like prod and `IYZICO_ALLOW_PROD=1` is not set — guardrail against accidental real-money charges from a dev session.
- All currency-bearing tools accept and return `TRY` by default, ISO-4217 codes for others. Always pass amounts as strings (Iyzico requirement).

## Tool surface (v0.1 — ship this, then iterate)

Start with these eight, in this order:

1. `iyzico_bin_inquiry` — given a 6-8 digit BIN, return card brand/type/issuer/installment info. **Read-only, no auth-sensitive output. Great smoke test.**
2. `iyzico_get_installment_info` — for a card BIN + amount, return available installment plans.
3. `iyzico_create_payment` — non-3DS payment. Inputs: amount, currency, card details, buyer, billing address, basket items. Output: status + paymentId + raw.
4. `iyzico_retrieve_payment` — look up a payment by paymentId.
5. `iyzico_refund_payment` — full or partial refund of a payment transaction. Requires paymentTransactionId.
6. `iyzico_cancel_payment` — cancel an authed-but-not-settled payment (different from refund — Iyzico distinguishes).
7. `iyzico_create_subscription` — recurring billing setup.
8. `iyzico_cancel_subscription` — cancel a subscription by referenceCode.

**Out of scope for v0.1:** 3DS flow (needs frontend redirect — bad fit for stdio MCP without a webhook server), Pazaryeri/Marketplace ops (separate product surface), webhook receivers (different shape).

## Coding rules

- **Zod for every tool input.** Pass the zod schema's `.shape` (or jsonSchema converter) as the MCP tool inputSchema. Never trust handler args.
- **Error mapping**: catch Iyzico's error responses (errorCode/errorMessage), wrap into MCP-friendly error objects. Don't leak HMAC signatures or full request bodies in errors — only what the user needs to fix the input.
- **No console.log in handlers**: use stderr only via a small logger; stdout is the MCP transport.
- **No global state**. The Iyzipay client is constructed once at server start from env, passed to handlers explicitly (or via a module-level singleton, fine — but no per-request mutation).
- **Currency is a string**, amount is a string, but expose typed wrappers so callers don't have to remember.
- **Locale**: always send `locale: 'tr'` to Iyzico unless the tool input overrides it. Error messages come back in the chosen locale — handy for Turkish-speaking users.

## Don't do

- Don't add a CLI alongside the MCP server. One thing well. The MCP is the product.
- Don't auto-load `.env`. Env vars come from the calling environment (Claude's MCP config). Reduces footguns.
- Don't ship a "framework". Ship 8 tools + great docs.
- Don't translate the README to Turkish in v0.1 — add a Turkish "Hızlı Başlangıç" section at the bottom of the English README. Saves maintenance burden.
- Don't add features that need a server (webhooks, 3DS callback) until there's user demand. Stdio MCP is the right surface.

## Release plan

- **v0.1.0**: 8 tools, sandbox-tested, README, biome+vitest CI, published to npm under `@qwertyvan/iyzico-mcp`.
- **v0.1.x**: bug fixes, error message improvements based on user reports.
- **v0.2.0**: 3DS flow via callback URL — only if v0.1 gets traction (≥50 installs).

## When in doubt

- Prefer shipping a smaller, polished tool surface to a sprawling beta. The README/Quick Start is the first thing users see; spend disproportionate time there.
- Iyzico's docs at https://dev.iyzipay.com are the source of truth. When the SDK and docs disagree, trust the docs and open an issue on the SDK.
- The reference quality bar is "if a junior Turkish dev pastes this into Claude Code with my MCP installed, they can take their first real payment in 15 minutes."
