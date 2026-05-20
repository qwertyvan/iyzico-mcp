# iyzico-mcp

A Model Context Protocol (MCP) server for [Iyzico](https://www.iyzico.com), Turkey's leading payment processor.

Use Iyzico from Claude or any MCP client: create payments, run refunds, look up cards, manage subscriptions — without writing the Iyzico API boilerplate.

> **Status:** pre-alpha. v0.1 is in progress.

## Quick start

```bash
claude mcp add iyzico -- npx -y @qwertyvan/iyzico-mcp
```

Set credentials in your MCP client config:

```jsonc
{
  "mcpServers": {
    "iyzico": {
      "command": "npx",
      "args": ["-y", "@qwertyvan/iyzico-mcp"],
      "env": {
        "IYZICO_API_KEY": "sandbox-...",
        "IYZICO_SECRET_KEY": "sandbox-...",
        "IYZICO_BASE_URL": "https://sandbox-api.iyzipay.com"
      }
    }
  }
}
```

The server refuses to start against production (`https://api.iyzipay.com`) unless `IYZICO_ALLOW_PROD=1` is also set. Guardrail against accidental real-money charges from dev sessions.

## Tools (v0.1)

- `iyzico_bin_inquiry` — card brand/type/issuer/installment info for a BIN
- `iyzico_get_installment_info` — installment plans for a BIN + amount
- `iyzico_create_payment` — non-3DS payment
- `iyzico_retrieve_payment` — look up a payment by id
- `iyzico_refund_payment` — full/partial refund of a transaction
- `iyzico_cancel_payment` — cancel an authed-but-not-settled payment
- `iyzico_create_subscription` — recurring billing
- `iyzico_cancel_subscription` — cancel by referenceCode

## Development

```bash
npm install
npm run build
npm test
```

## Hızlı Başlangıç (Türkçe)

> Coming soon.

## License

MIT
