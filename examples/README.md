# Examples

Illustrative transcripts of a junior developer using Claude with `iyzico-mcp` installed. Values are not real; sandbox card numbers come from https://dev.iyzipay.com/en/test-cards. The transcripts are meant to give you a 30-second feel for what the MCP can do.

- [01 — Investigate a failed payment](./01-investigate-failed-payment.md) — using `iyzico_retrieve_payment` to figure out why a payment failed and explaining it to a non-technical teammate.
- [02 — Refund from chat](./02-refund-from-chat.md) — issuing a partial refund from Claude with the right `paymentTransactionId`.
- [03 — BIN lookup and installment check](./03-bin-and-installment-check.md) — chaining `iyzico_bin_inquiry` and `iyzico_get_installment_info` to answer a checkout question.
- [04 — Subscription lifecycle](./04-subscription-lifecycle.md) — starting and later cancelling a subscription via the MCP.
