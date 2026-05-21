# 04 — Subscription lifecycle

**What this shows:** starting and later cancelling a subscription via the MCP.

> This is an illustrative transcript; values are not real. Use the Iyzico sandbox card numbers from https://dev.iyzipay.com/en/test-cards.

> **User:** Start a Premium plan subscription for jane.doe@example.com on the sandbox card. Pricing plan reference code is `ppl_premium_001`.

> **Claude:** Starting the subscription now with the sandbox Mastercard and plausible test buyer details.

```json
{
  "tool": "iyzico_create_subscription",
  "arguments": {
    "pricingPlanReferenceCode": "ppl_premium_001",
    "subscriptionInitialStatus": "ACTIVE",
    "paymentCard": {
      "cardHolderName": "Jane Doe",
      "cardNumber": "5528790000000008",
      "expireYear": "2030",
      "expireMonth": "12",
      "cvc": "123",
      "registerConsumerCard": true
    },
    "customer": {
      "name": "Jane",
      "surname": "Doe",
      "email": "jane.doe@example.com",
      "gsmNumber": "+905555555555",
      "identityNumber": "<redacted>",
      "billingAddress": {
        "contactName": "Jane Doe",
        "address": "Test Mah. Test Sok. No:1",
        "city": "Istanbul",
        "country": "Turkey",
        "zipCode": "34000",
        "district": "Kadikoy"
      }
    }
  }
}
```

```json
{
  "subscriptionReferenceCode": "sub_abc123",
  "parentReferenceCode": null,
  "pricingPlanReferenceCode": "ppl_premium_001",
  "customerReferenceCode": "cus_9f4e21",
  "subscriptionStatus": "ACTIVE",
  "startDate": "2026-05-21T14:02:11+03:00",
  "trialDays": 0,
  "trialStartDate": null,
  "trialEndDate": null,
  "createdDate": "2026-05-21T14:02:11+03:00",
  "conversationId": "conv-sub-create-1"
}
```

> **Claude:** Subscription is live. Reference code is `sub_abc123`, status `ACTIVE`, started 2026-05-21. The card was charged for the first period and registered for future renewals (`registerConsumerCard: true`). No trial period was configured on the plan.

---

> **User:** (later that day) Cancel that subscription.

> **Claude:** Cancelling `sub_abc123` now.

```json
{
  "tool": "iyzico_cancel_subscription",
  "arguments": {
    "subscriptionReferenceCode": "sub_abc123"
  }
}
```

```json
{
  "status": "cancelled",
  "subscriptionReferenceCode": "sub_abc123",
  "conversationId": "conv-sub-cancel-1"
}
```

> **Claude:** Done. `sub_abc123` is cancelled — Iyzico will not run further billing cycles against the registered card. The current paid period stays active until its natural end; no refund was issued. If the customer wants the remainder refunded, use `iyzico_refund_payment` against the latest period's `paymentTransactionId`.
