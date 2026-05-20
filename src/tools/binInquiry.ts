import { z } from 'zod';
import { assertOk } from '../client.js';
import { conversationIdSchema, localeSchema } from '../schemas.js';
import type { ToolDef } from './types.js';

const inputShape = {
  binNumber: z
    .string()
    .regex(/^\d{6,8}$/, 'binNumber must be 6 to 8 digits'),
  locale: localeSchema.optional(),
  conversationId: conversationIdSchema,
};

const inputSchema = z.object(inputShape);

export const binInquiryTool: ToolDef<typeof inputShape> = {
  name: 'iyzico_bin_inquiry',
  title: 'Look up card BIN',
  description:
    'Given a 6-8 digit BIN (first digits of a card number), return the card brand, type, ' +
    'issuer bank and family. Read-only. Useful for installment routing or fraud checks.',
  inputSchema: inputShape,
  annotations: {
    readOnlyHint: true,
    idempotentHint: true,
    openWorldHint: true,
  },
  handler: async (rawArgs, { client }) => {
    const args = inputSchema.parse(rawArgs);
    const response = await client.binNumberRetrieve({
      binNumber: args.binNumber,
      locale: args.locale ?? 'tr',
      conversationId: args.conversationId,
    });
    assertOk(response);

    return {
      binNumber: response.binNumber,
      cardType: response.cardType,
      cardAssociation: response.cardAssociation,
      cardFamily: response.cardFamily,
      bankName: response.bankName,
      bankCode: response.bankCode,
      commercial: response.commercial === 1,
      conversationId: response.conversationId,
    };
  },
};
