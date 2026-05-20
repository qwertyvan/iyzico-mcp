import { z } from 'zod';
import { assertOk } from '../client.js';
import { conversationIdSchema, localeSchema } from '../schemas.js';
import type { ToolDef } from './types.js';

const inputShape = {
  paymentId: z.string().min(1).max(64),
  paymentConversationId: z.string().min(1).max(64).optional(),
  locale: localeSchema.optional(),
  conversationId: conversationIdSchema,
};

const inputSchema = z.object(inputShape);

export const retrievePaymentTool: ToolDef<typeof inputShape> = {
  name: 'iyzico_retrieve_payment',
  title: 'Look up a payment',
  description:
    'Fetch the full Iyzico payment record (status, amount, item transactions, card info) by paymentId.',
  inputSchema: inputShape,
  annotations: {
    readOnlyHint: true,
    idempotentHint: true,
    openWorldHint: true,
  },
  handler: async (rawArgs, { client }) => {
    const args = inputSchema.parse(rawArgs);
    const response = await client.paymentRetrieve({
      paymentId: args.paymentId,
      paymentConversationId: args.paymentConversationId,
      locale: args.locale ?? 'tr',
      conversationId: args.conversationId,
    });
    assertOk(response);

    return {
      paymentId: response.paymentId,
      paymentStatus: response.paymentStatus,
      fraudStatus: response.fraudStatus,
      price: response.price,
      paidPrice: response.paidPrice,
      currency: response.currency,
      installment: response.installment,
      basketId: response.basketId,
      binNumber: response.binNumber,
      lastFourDigits: response.lastFourDigits,
      cardType: response.cardType,
      cardAssociation: response.cardAssociation,
      cardFamily: response.cardFamily,
      authCode: response.authCode,
      hostReference: response.hostReference,
      phase: response.phase,
      itemTransactions:
        response.itemTransactions?.map((t) => ({
          itemId: t.itemId,
          paymentTransactionId: t.paymentTransactionId,
          transactionStatus: t.transactionStatus,
          price: t.price,
          paidPrice: t.paidPrice,
        })) ?? [],
      conversationId: response.conversationId,
    };
  },
};
