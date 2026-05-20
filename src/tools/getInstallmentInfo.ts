import { z } from 'zod';
import { assertOk } from '../client.js';
import { conversationIdSchema, localeSchema } from '../schemas.js';
import type { ToolDef } from './types.js';

const inputShape = {
  binNumber: z.string().regex(/^\d{6,8}$/, 'binNumber must be 6 to 8 digits'),
  price: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, 'price must be a decimal string like "100" or "100.00"'),
  currency: z
    .enum(['TRY', 'EUR', 'USD', 'GBP', 'IRR', 'NOK', 'RUB', 'CHF'])
    .default('TRY')
    .optional(),
  locale: localeSchema.optional(),
  conversationId: conversationIdSchema,
};

const inputSchema = z.object(inputShape);

export const getInstallmentInfoTool: ToolDef<typeof inputShape> = {
  name: 'iyzico_get_installment_info',
  title: 'Look up installment options',
  description:
    'Given a 6-8 digit card BIN and a price, return available installment plans ' +
    '(1/2/3/6/9/12 months) and per-installment pricing.',
  inputSchema: inputShape,
  annotations: {
    readOnlyHint: true,
    idempotentHint: true,
    openWorldHint: true,
  },
  handler: async (rawArgs, { client }) => {
    const args = inputSchema.parse(rawArgs);
    const response = await client.installmentInfoRetrieve({
      binNumber: args.binNumber,
      price: args.price,
      currency: args.currency ?? 'TRY',
      locale: args.locale ?? 'tr',
      conversationId: args.conversationId,
    });
    assertOk(response);

    return {
      installmentDetails:
        response.installmentDetails?.map((d) => ({
          binNumber: d.binNumber,
          cardType: d.cardType,
          cardAssociation: d.cardAssociation,
          cardFamilyName: d.cardFamilyName,
          bankName: d.bankName,
          force3ds: d.force3ds === 1,
          commercial: d.commercial === 1,
          installmentPrices: d.installmentPrices.map((p) => ({
            installmentNumber: p.installmentNumber,
            installmentPrice: p.installmentPrice,
            totalPrice: p.totalPrice,
          })),
        })) ?? [],
      conversationId: response.conversationId,
    };
  },
};
