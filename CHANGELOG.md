# Changelog

All notable changes to `@qwertyvan/iyzico-mcp` are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] — 2026-05-21

### Added

- Initial release. MCP server exposing the following Iyzico operations over stdio:
  - `iyzico_bin_inquiry` — card BIN lookup
  - `iyzico_get_installment_info` — installment plans for a BIN + amount
  - `iyzico_create_payment` — non-3DS payment
  - `iyzico_retrieve_payment` — payment lookup by id
  - `iyzico_refund_payment` — full or partial refund
  - `iyzico_cancel_payment` — cancel an authed-but-not-settled payment
  - `iyzico_create_subscription` — start a recurring subscription
  - `iyzico_cancel_subscription` — cancel a subscription
- Production guardrail: server refuses to start against `https://api.iyzipay.com` unless `IYZICO_ALLOW_PROD=1` is set.
- Credentials read from env vars only — never accepted as tool arguments.
- All tool inputs validated with zod; card data forwarded straight to Iyzico and never included in error messages or tool output.
- GitHub Actions CI: typecheck, lint, build, test on Node 20 and 22.
- Optional sandbox integration test (gated behind `RUN_IYZICO_SANDBOX_TESTS=1`) that hits the live Iyzico sandbox via `iyzico_bin_inquiry`.

[Unreleased]: https://github.com/qwertyvan/iyzico-mcp/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/qwertyvan/iyzico-mcp/releases/tag/v0.1.0
