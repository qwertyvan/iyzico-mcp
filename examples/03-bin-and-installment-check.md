# 03 — BIN lookup and installment check

**What this shows:** chaining `iyzico_bin_inquiry` and `iyzico_get_installment_info` to answer a checkout question.

> This is an illustrative transcript; values are not real. Use the Iyzico sandbox card numbers from https://dev.iyzipay.com/en/test-cards.

> **User:** Customer wants to pay 1200 TL on a card starting 540667. Can they pay in 6 installments?

> **Claude:** Let me check the card and the installment plan.

```json
{
  "tool": "iyzico_bin_inquiry",
  "arguments": {
    "binNumber": "540667"
  }
}
```

```json
{
  "binNumber": "540667",
  "cardType": "DEBIT_CARD",
  "cardAssociation": "MASTER_CARD",
  "cardFamily": "Paraf",
  "bankName": "Halkbank",
  "bankCode": 12,
  "commercial": false,
  "conversationId": "conv-bin-1"
}
```

```json
{
  "tool": "iyzico_get_installment_info",
  "arguments": {
    "binNumber": "540667",
    "price": "1200",
    "currency": "TRY"
  }
}
```

```json
{
  "installmentDetails": [
    {
      "binNumber": "540667",
      "cardType": "DEBIT_CARD",
      "cardAssociation": "MASTER_CARD",
      "cardFamilyName": "Paraf",
      "bankName": "Halkbank",
      "force3ds": false,
      "commercial": false,
      "installmentPrices": [
        { "installmentNumber": 1, "installmentPrice": "1200.00", "totalPrice": "1200.00" },
        { "installmentNumber": 2, "installmentPrice": "618.00",  "totalPrice": "1236.00" },
        { "installmentNumber": 3, "installmentPrice": "420.00",  "totalPrice": "1260.00" },
        { "installmentNumber": 6, "installmentPrice": "222.00",  "totalPrice": "1332.00" },
        { "installmentNumber": 9, "installmentPrice": "153.33",  "totalPrice": "1380.00" },
        { "installmentNumber": 12,"installmentPrice": "120.00",  "totalPrice": "1440.00" }
      ]
    }
  ],
  "conversationId": "conv-inst-1"
}
```

> **Claude:** Yes — 6 installments is available on that card.
>
> - Card: Mastercard Paraf, issued by Halkbank. It's a **debit card** (not credit), which sometimes restricts installments at other processors; Iyzico is fine with it here.
> - 6-installment plan: **222.00 TRY/month**, total **1332.00 TRY** (132 TRY above the cash price — the bank's installment fee).
> - For comparison: 3 installments → 420.00 TRY/month (total 1260), 12 installments → 120.00 TRY/month (total 1440).
> - `force3ds` is false, so this BIN does not require a 3DS flow at the installment-routing layer. (Your own risk rules may still force 3DS.)
