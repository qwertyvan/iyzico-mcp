import { z } from 'zod';
import { assertOk } from '../client.js';
import { conversationIdSchema, localeSchema } from '../schemas.js';
import type { ToolDef } from './types.js';

const inputShape = {
  subscriptionReferenceCode: z.string().min(1).max(64),
  locale: localeSchema.optional(),
  conversationId: conversationIdSchema,
};

const inputSchema = z.object(inputShape);

export const cancelSubscriptionTool: ToolDef<typeof inputShape> = {
  name: 'iyzico_cancel_subscription',
  title: 'Cancel a subscription',
  description:
    'Cancel an active Iyzico subscription by its reference code; stops further billing while existing paid periods remain.',
  inputSchema: inputShape,
  annotations: {
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: true,
    openWorldHint: true,
  },
  handler: async (rawArgs, { client }) => {
    const args = inputSchema.parse(rawArgs);
    const response = await client.subscriptionCancel({
      subscriptionReferenceCode: args.subscriptionReferenceCode,
      locale: args.locale ?? 'tr',
      conversationId: args.conversationId,
    });
    assertOk(response);

    return {
      status: 'cancelled' as const,
      subscriptionReferenceCode: args.subscriptionReferenceCode,
      conversationId: response.conversationId,
    };
  },
};
