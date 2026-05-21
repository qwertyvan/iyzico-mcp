# Contributing

Thanks for considering a contribution.

## Setup

```bash
git clone https://github.com/qwertyvan/iyzico-mcp.git
cd iyzico-mcp
npm install
npm test
```

## Running sandbox integration tests

Unit tests mock the Iyzico SDK and run by default. The sandbox integration test is opt-in: set `RUN_IYZICO_SANDBOX_TESTS=1` along with `IYZICO_API_KEY` and `IYZICO_SECRET_KEY` from a sandbox merchant account, then:

```bash
RUN_IYZICO_SANDBOX_TESTS=1 IYZICO_API_KEY=sandbox-... IYZICO_SECRET_KEY=sandbox-... npm test
```

Never run this with production credentials.

## Adding a new Iyzico tool

`src/tools/binInquiry.ts` is the canonical pattern — copy its shape. The five steps:

1. Extend ambient types in `src/iyzipay.d.ts` for the request/response shape.
2. Add a promisified method on `IyzicoClient` in `src/client.ts`.
3. Create the new file under `src/tools/` exporting a `ToolDef`.
4. Register it in `src/tools/index.ts`.
5. Add a unit test in `tests/` that mocks the SDK call (see `tests/binInquiry.test.ts`).

## Style

`npm run lint` (biome) must pass. Run `npm run format` to autofix formatting.

## Commits

Imperative mood ("Add x", not "Added x"). Keep the subject around 50 characters, blank line, body if needed.

## Pull requests

- Target `main`.
- CI must be green.
- One approval before merge.
- Keep PRs focused — one tool or one fix per PR.

## License

Contributions are submitted under the MIT license. Commercial use and modification of this project are permitted under MIT.

## Code of conduct

See [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
