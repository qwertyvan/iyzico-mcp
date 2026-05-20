import { z } from 'zod';
import { assertOk } from '../client.js';
import { conversationIdSchema, localeSchema } from '../schemas.js';
import type { ToolDef } from './types.js';

const inputShape = {
  paymentId: z.string().min(1).max(64),
  ip: z.string().min(7).max(64),
  reason: z.enum(['DOUBLE_PAYMENT', 'BUYER_REQUEST', 'FRAUD', 'OTHER']).optional(),
  description: z.string().max(256).optional(),
  locale: localeSchema.optional(),
  conversationId: conversationIdSchema,
};

const inputSchema = z.object(inputShape);

export const cancelPaymentTool: ToolDef<typeof inputShape> = {
  name: 'iyzico_cancel_payment',
  title: 'Cancel an unsettled payment',
  description:
    'Void an authed-but-not-yet-settled payment (typically same-day); for settled payments use `iyzico_refund_payment` instead.',
  inputSchema: inputShape,
  annotations: {
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: true,
    openWorldHint: true,
  },
  handler: async (rawArgs, { client }) => {
    const args = inputSchema.parse(rawArgs);
    const response = await client.cancelCreate({
      paymentId: args.paymentId,
      ip: args.ip,
      reason: args.reason,
      description: args.description,
      locale: args.locale ?? 'tr',
      conversationId: args.conversationId,
    });
    assertOk(response);

    return {
      paymentId: response.paymentId,
      price: response.price,
      currency: response.currency,
      authCode: response.authCode,
      hostReference: response.hostReference,
      conversationId: response.conversationId,
    };
  },
};
