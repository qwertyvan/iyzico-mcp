# 02 — Refund from chat

**What this shows:** issuing a partial refund from Claude with the right `paymentTransactionId`.

> This is an illustrative transcript; values are not real. Use the Iyzico sandbox card numbers from https://dev.iyzipay.com/en/test-cards.

> **User:** Refund 50 TL of paymentTransactionId tx_xyz789 — buyer requested it.

> **Claude:** Iyzico requires an originating IP address on refund calls for the audit trail. What IP should I record? (Usually the IP of the agent or system initiating the refund.)

> **User:** 192.0.2.1

> **Claude:** Issuing the refund now.

```json
{
  "tool": "iyzico_refund_payment",
  "arguments": {
    "paymentTransactionId": "tx_xyz789",
    "price": "50.00",
    "ip": "192.0.2.1",
    "currency": "TRY",
    "reason": "BUYER_REQUEST",
    "description": "Buyer requested partial refund via support chat"
  }
}
```

```json
{
  "paymentId": "pay_a1b2c3",
  "paymentTransactionId": "tx_xyz789",
  "price": "50.00",
  "currency": "TRY",
  "authCode": "421337",
  "hostReference": "612499034218",
  "conversationId": "conv-7c2a"
}
```

> **Claude:** Refund completed. 50.00 TRY was returned against paymentTransactionId `tx_xyz789` (parent payment `pay_a1b2c3`). The bank auth code is `421337` and Iyzico's hostReference is `612499034218` — keep those if you need to reconcile with the merchant statement.
>
> Note this was a partial refund of that single transaction line; if the original order had more items, their `paymentTransactionId`s are untouched. Funds typically land back on the buyer's card in 2–7 business days depending on their bank.
