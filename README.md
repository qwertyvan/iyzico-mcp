# iyzico-mcp

[![CI](https://github.com/qwertyvan/iyzico-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/qwertyvan/iyzico-mcp/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@qwertyvan/iyzico-mcp.svg)](https://www.npmjs.com/package/@qwertyvan/iyzico-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

A Model Context Protocol (MCP) server for [Iyzico](https://www.iyzico.com), Turkey's payment processor. Lets Claude (or any MCP client) create payments, run refunds, query transactions, manage subscriptions, and inspect cards from natural language — without writing Iyzico API boilerplate.

**Status:** v0.1 (8 tools, sandbox-tested).

> **For ops, not checkout.** This MCP shines when you want Claude to *operate* an Iyzico account — refunds, lookups, subscription management, ad-hoc reporting. It does **not** replace an embedded SDK in your checkout page. Use it as a chat-driven cockpit; ship customer-facing charges through your app.

## Quickstart — Claude Code

```bash
claude mcp add iyzico -- npx -y @qwertyvan/iyzico-mcp
```

Then set credentials in your MCP client config (env block on the server entry):

```bash
IYZICO_API_KEY=sandbox-xxxxxxxxxxxxxxxxxxxxxxxx
IYZICO_SECRET_KEY=sandbox-xxxxxxxxxxxxxxxxxxxxxxxx
IYZICO_BASE_URL=https://sandbox-api.iyzipay.com
```

## Quickstart — Claude Desktop

Add this to `claude_desktop_config.json`:

```jsonc
{
  "mcpServers": {
    "iyzico": {
      "command": "npx",
      "args": ["-y", "@qwertyvan/iyzico-mcp"],
      "env": {
        "IYZICO_API_KEY": "sandbox-xxxxxxxxxxxxxxxxxxxxxxxx",
        "IYZICO_SECRET_KEY": "sandbox-xxxxxxxxxxxxxxxxxxxxxxxx",
        "IYZICO_BASE_URL": "https://sandbox-api.iyzipay.com"
      }
    }
  }
}
```

The server refuses to start against the production host unless `IYZICO_ALLOW_PROD=1` is also set — guardrail against accidental real-money charges from a dev session.

## Getting Iyzico sandbox credentials

- Sign up at https://sandbox-merchant.iyzipay.com.
- From the merchant panel, grab your **API key** and **secret key**.
- That's it — paste them into the env block above.
- Sandbox test cards (Visa, Mastercard, Troy, failure scenarios) live at https://dev.iyzipay.com/en/test-cards. Pull numbers from there; this README intentionally does not paste card numbers.

## Environment variables

| Var                  | Required | Default                              | Description                                                                                          |
| -------------------- | -------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `IYZICO_API_KEY`     | yes      | —                                    | Iyzico API key from your merchant panel.                                                             |
| `IYZICO_SECRET_KEY`  | yes      | —                                    | Iyzico secret key. Used to sign requests; never sent in tool args.                                   |
| `IYZICO_BASE_URL`    | no       | `https://sandbox-api.iyzipay.com`    | API base URL. Production is `https://api.iyzipay.com`.                                               |
| `IYZICO_ALLOW_PROD`  | no       | unset                                | Must be `1` to allow `IYZICO_BASE_URL` to point at production. Server refuses to start otherwise.    |

## Tools

| Tool                          | What it does                                                                                            | Key inputs                                                                                                            |
| ----------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `iyzico_bin_inquiry`          | Returns card brand, type, issuer bank and family for a 6-8 digit BIN. Read-only.                        | `binNumber`                                                                                                           |
| `iyzico_get_installment_info` | Returns available installment plans (1/2/3/6/9/12) and per-installment pricing for a BIN + price.       | `binNumber`, `price`, `currency`                                                                                      |
| `iyzico_create_payment`       | Non-3DS payment: charges a card for an order with buyer, billing/shipping addresses and basket items.   | `price`, `paidPrice`, `currency`, `installment`, `paymentCard`, `buyer`, `shippingAddress`, `billingAddress`, `basketItems` |
| `iyzico_retrieve_payment`     | Fetches the full payment record (status, amount, item transactions, card info) by `paymentId`.          | `paymentId`                                                                                                           |
| `iyzico_refund_payment`       | Refunds part or all of a settled payment transaction; target is `paymentTransactionId`, not `paymentId`.| `paymentTransactionId`, `price`, `ip`, `currency`, `reason`                                                           |
| `iyzico_cancel_payment`       | Voids an authed-but-not-yet-settled payment (same-day). For settled payments use `iyzico_refund_payment`.| `paymentId`, `ip`, `reason`                                                                                          |
| `iyzico_create_subscription`  | Starts a recurring subscription for a customer against an existing Iyzico pricing plan.                 | `pricingPlanReferenceCode`, `subscriptionInitialStatus`, `paymentCard`, `customer`                                    |
| `iyzico_cancel_subscription`  | Cancels an active subscription by its reference code; stops future billing.                             | `subscriptionReferenceCode`                                                                                           |

## Example prompts

Plain-English prompts you can type into Claude with this MCP installed:

- "What kind of card is BIN 554960?" → `iyzico_bin_inquiry`
- "Can BIN 540667 pay 1200 TL in 6 installments? Show me the plan." → `iyzico_get_installment_info`
- "Charge this sandbox card 199.90 TL for one 'Premium plan' item — buyer is Selim Kaya, Istanbul, [test data]." → `iyzico_create_payment`
- "Look up payment id `12345678` and tell me whether it settled." → `iyzico_retrieve_payment`
- "Refund 50 TL of paymentTransactionId `tx_abc` — buyer requested it." → `iyzico_refund_payment`
- "Cancel subscription `sub_xyz` for this customer." → `iyzico_cancel_subscription`

## What's out of scope (v0.1)

- **3DS flow.** Iyzico's 3DS is a browser redirect to the bank. A stdio MCP server can't host the callback URL the bank posts back to, so the loop can't close. v0.2 may add a callback-URL flow (small embedded HTTP server) if v0.1 gets traction.
- **Marketplace ops (Pazaryeri).** Sub-merchants, payouts and approval flows are a separate Iyzico product surface; not in v0.1.
- **Webhook receivers.** Receiving Iyzico webhooks needs a long-running HTTP listener, which is a different shape from a stdio MCP. Out of scope.

## Local development

```bash
git clone https://github.com/qwertyvan/iyzico-mcp.git
cd iyzico-mcp
npm install
npm run build
npm test
npm run typecheck
npm run lint
```

Testing strategy: **vitest** with a mocked `iyzipay` client — no live API calls in unit tests. A single optional integration test hits the Iyzico **sandbox** behind an env flag.

## Documentation

- [`examples/`](./examples/) — short transcripts showing Claude using each tool: investigate a failed payment, refund from chat, BIN + installment check, subscription lifecycle.
- [`CONTRIBUTING.md`](./CONTRIBUTING.md) — setup, adding a new tool, PR process.
- [`SECURITY.md`](./SECURITY.md) — vulnerability disclosure.
- [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) — community expectations.
- [`CHANGELOG.md`](./CHANGELOG.md) — release notes.

## Security notes

- **Credentials only via env vars, never as tool args.** `IYZICO_API_KEY` and `IYZICO_SECRET_KEY` are read from the process env at server start and never accepted in tool inputs, so they can't leak into Claude transcripts.
- **Refuses production without explicit opt-in.** If `IYZICO_BASE_URL` resolves to `api.iyzipay.com` and `IYZICO_ALLOW_PROD=1` is not set, the server refuses to start.
- **Card data is forwarded straight to Iyzico.** Card numbers and CVCs are passed to the Iyzico SDK and never logged, never returned in tool output, never echoed in error messages.

## License

MIT — see [LICENSE](./LICENSE).

## Hızlı Başlangıç (Türkçe)

Claude Code için kurulum:

```bash
claude mcp add iyzico -- npx -y @qwertyvan/iyzico-mcp
```

Sandbox bilgilerinizi ortam değişkenleri olarak verin: `IYZICO_API_KEY`, `IYZICO_SECRET_KEY`, `IYZICO_BASE_URL=https://sandbox-api.iyzipay.com`. Sandbox merchant paneli: https://sandbox-merchant.iyzipay.com. Test kartları için: https://dev.iyzipay.com/en/test-cards.

Örnek istek: "554960 ile başlayan kart hangi banka? 1200 TL 6 taksit yapabilir mi?" — Claude `iyzico_bin_inquiry` ve `iyzico_get_installment_info`'yu çağırır.

Üretim ortamına geçmek için ayrıca `IYZICO_ALLOW_PROD=1` ayarlamanız gerekir; aksi halde sunucu başlamaz.
