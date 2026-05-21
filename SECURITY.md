# Security Policy

## Supported versions

Only the latest `0.1.x` is supported for security fixes.

| Version | Supported |
| ------- | --------- |
| 0.1.x   | yes       |
| < 0.1   | no        |

## Reporting a vulnerability

Email **kayaselimoglu@gmail.com** with subject prefix `[iyzico-mcp security]`. Do not open a public issue.

Expect an acknowledgement within 7 days. If the report is reproducible, we will coordinate a fix and a disclosure timeline with you before publishing.

### Do not include in reports

- Real `IYZICO_API_KEY` or `IYZICO_SECRET_KEY` values.
- Full card PANs (primary account numbers) or CVCs.
- Any production payment data.

Sanitize first — placeholder strings like `<redacted>` are fine.

## Threat model

This MCP runs in the user's terminal (or Claude Desktop / Claude Code process) and trusts whoever invokes it. The local environment is the trust boundary.

The following are intentional defense-in-depth measures. **Any bypass is a vulnerability — please report it:**

- The `IYZICO_ALLOW_PROD=1` guardrail. If `IYZICO_BASE_URL` resolves to `api.iyzipay.com` and the flag isn't set, the server refuses to start. Any way to start it against production without the flag is a vulnerability.
- Credentials are read from env vars only. Any path that lets a tool argument set `IYZICO_API_KEY` or `IYZICO_SECRET_KEY` is a vulnerability.
- Card numbers and CVCs are forwarded directly to the Iyzico SDK and intentionally never logged or echoed in tool output. Any leak into stdout, stderr, error messages, or tool responses is a vulnerability.

## What is not in scope

- Vulnerabilities in the underlying `iyzipay` npm package — report those to [iyzico/iyzipay-node](https://github.com/iyzico/iyzipay-node).
- Iyzico API behavior or merchant panel issues — contact Iyzico support directly.
- Denial of service against a stdio MCP server invoked locally is not in scope (the operator can stop the process).
