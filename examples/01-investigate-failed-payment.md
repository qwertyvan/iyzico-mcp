# 01 — Investigate a failed payment

**What this shows:** using `iyzico_retrieve_payment` to figure out why a payment failed and explaining it to a non-technical teammate.

> This is an illustrative transcript; values are not real. Use the Iyzico sandbox card numbers from https://dev.iyzipay.com/en/test-cards.

> **User:** Why did payment pay_a1b2c3 fail? Customer support is asking.

> **Claude:** Looking it up.

```json
{
  "tool": "iyzico_retrieve_payment",
  "arguments": {
    "paymentId": "pay_a1b2c3"
  }
}
```

```json
{
  "paymentId": "pay_a1b2c3",
  "paymentStatus": "FAILURE",
  "fraudStatus": 1,
  "price": "199.90",
  "paidPrice": "199.90",
  "currency": "TRY",
  "installment": 1,
  "basketId": "B-2026-0481",
  "binNumber": "552879",
  "lastFourDigits": "0008",
  "cardType": "CREDIT_CARD",
  "cardAssociation": "MASTER_CARD",
  "cardFamily": "Bonus",
  "authCode": null,
  "hostReference": null,
  "phase": "AUTH",
  "errorCode": "10051",
  "errorMessage": "Kart limiti yetersiz. Hint: Insufficient funds.",
  "itemTransactions": [],
  "conversationId": "conv-9f1d"
}
```

> **Claude:** The payment failed because the card was declined for insufficient funds. Iyzico returned error code `10051` with message "Kart limiti yetersiz" — the MCP appends an English hint ("Insufficient funds") so it's easy to relay.
>
> Nothing was charged: `paymentStatus` is `FAILURE` and there is no `authCode` or `hostReference`. The fraud check passed (`fraudStatus: 1`), so this was not flagged as fraud — the bank simply refused the charge.
>
> What to tell the customer: their card (Mastercard Bonus ending 0008) didn't have enough available limit for the 199.90 TRY charge. Ask them to try a different card, or to retry after their next statement / a transfer to the card. No refund is needed since nothing settled.
