import { z } from 'zod';
import { assertOk } from '../client.js';
import { conversationIdSchema, localeSchema } from '../schemas.js';
import type { ToolDef } from './types.js';

const inputShape = {
  paymentTransactionId: z.string().min(1).max(64),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, 'price must be a decimal string'),
  ip: z.string().min(7).max(64),
  currency: z.enum(['TRY', 'EUR', 'USD', 'GBP', 'IRR', 'NOK', 'RUB', 'CHF']).default('TRY'),
  reason: z.enum(['DOUBLE_PAYMENT', 'BUYER_REQUEST', 'FRAUD', 'OTHER']).optional(),
  description: z.string().max(256).optional(),
  locale: localeSchema.optional(),
  conversationId: conversationIdSchema,
};

const inputSchema = z.object(inputShape);

export const refundPaymentTool: ToolDef<typeof inputShape> = {
  name: 'iyzico_refund_payment',
  title: 'Refund a payment transaction',
  description:
    "Refund part or all of a settled payment transaction; target is paymentTransactionId (per-item), not paymentId — get it from create_payment or retrieve_payment's itemTransactions[].paymentTransactionId.",
  inputSchema: inputShape,
  annotations: {
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: true,
    openWorldHint: true,
  },
  handler: async (rawArgs, { client }) => {
    const args = inputSchema.parse(rawArgs);
    const response = await client.refundCreate({
      paymentTransactionId: args.paymentTransactionId,
      price: args.price,
      ip: args.ip,
      currency: args.currency,
      reason: args.reason,
      description: args.description,
      locale: args.locale ?? 'tr',
      conversationId: args.conversationId,
    });
    assertOk(response);

    return {
      paymentId: response.paymentId,
      paymentTransactionId: response.paymentTransactionId,
      price: response.price,
      currency: response.currency,
      authCode: response.authCode,
      hostReference: response.hostReference,
      conversationId: response.conversationId,
    };
  },
};
