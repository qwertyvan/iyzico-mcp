import { z } from 'zod';
import { IyzicoApiError, assertOk } from '../client.js';
import { conversationIdSchema, localeSchema } from '../schemas.js';
import type { ToolDef } from './types.js';

const addressShape = z.object({
  address: z.string().min(1),
  contactName: z.string().min(1),
  city: z.string().min(1),
  country: z.string().min(1),
  zipCode: z.string().optional(),
  district: z.string().optional(),
});

const inputShape = {
  pricingPlanReferenceCode: z.string().min(1).max(64),
  subscriptionInitialStatus: z.enum(['ACTIVE', 'PENDING']).default('ACTIVE'),
  callbackUrl: z.string().url().optional(),
  paymentCard: z.object({
    cardHolderName: z.string().min(1),
    cardNumber: z.string().regex(/^\d{12,19}$/, 'cardNumber must be 12 to 19 digits'),
    expireYear: z.string().regex(/^\d{2,4}$/, 'expireYear must be 2 to 4 digits'),
    expireMonth: z.string().regex(/^\d{1,2}$/, 'expireMonth must be 1 to 2 digits'),
    cvc: z.string().regex(/^\d{3,4}$/, 'cvc must be 3 to 4 digits'),
    registerConsumerCard: z.boolean().optional(),
  }),
  customer: z.object({
    name: z.string().min(1),
    surname: z.string().min(1),
    identityNumber: z.string().optional(),
    email: z.string().email(),
    gsmNumber: z.string().optional(),
    billingAddress: addressShape,
    shippingAddress: addressShape.optional(),
  }),
  locale: localeSchema.optional(),
  conversationId: conversationIdSchema,
};

const inputSchema = z.object(inputShape);

export const createSubscriptionTool: ToolDef<typeof inputShape> = {
  name: 'iyzico_create_subscription',
  title: 'Start a subscription',
  description:
    'Start a recurring subscription for a customer against an existing Iyzico pricing plan ' +
    '(configured in the merchant panel). Charges the card immediately if ' +
    'subscriptionInitialStatus=ACTIVE.',
  inputSchema: inputShape,
  annotations: {
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: true,
  },
  handler: async (rawArgs, { client }) => {
    const args = inputSchema.parse(rawArgs);

    try {
      const response = await client.subscriptionInitialize({
        locale: args.locale ?? 'tr',
        conversationId: args.conversationId,
        pricingPlanReferenceCode: args.pricingPlanReferenceCode,
        subscriptionInitialStatus: args.subscriptionInitialStatus,
        callbackUrl: args.callbackUrl,
        paymentCard: {
          cardHolderName: args.paymentCard.cardHolderName,
          cardNumber: args.paymentCard.cardNumber,
          expireYear: args.paymentCard.expireYear,
          expireMonth: args.paymentCard.expireMonth,
          cvc: args.paymentCard.cvc,
          registerConsumerCard: args.paymentCard.registerConsumerCard,
        },
        customer: {
          name: args.customer.name,
          surname: args.customer.surname,
          identityNumber: args.customer.identityNumber,
          email: args.customer.email,
          gsmNumber: args.customer.gsmNumber,
          billingAddress: {
            address: args.customer.billingAddress.address,
            contactName: args.customer.billingAddress.contactName,
            city: args.customer.billingAddress.city,
            country: args.customer.billingAddress.country,
            zipCode: args.customer.billingAddress.zipCode,
            district: args.customer.billingAddress.district,
          },
          shippingAddress: args.customer.shippingAddress
            ? {
                address: args.customer.shippingAddress.address,
                contactName: args.customer.shippingAddress.contactName,
                city: args.customer.shippingAddress.city,
                country: args.customer.shippingAddress.country,
                zipCode: args.customer.shippingAddress.zipCode,
                district: args.customer.shippingAddress.district,
              }
            : undefined,
        },
      });
      assertOk(response);

      return {
        subscriptionReferenceCode: response.data?.referenceCode,
        parentReferenceCode: response.data?.parentReferenceCode,
        pricingPlanReferenceCode: response.data?.pricingPlanReferenceCode,
        customerReferenceCode: response.data?.customerReferenceCode,
        subscriptionStatus: response.data?.subscriptionStatus,
        startDate: response.data?.startDate,
        trialDays: response.data?.trialDays,
        trialStartDate: response.data?.trialStartDate,
        trialEndDate: response.data?.trialEndDate,
        createdDate: response.data?.createdDate,
        conversationId: response.conversationId,
      };
    } catch (err) {
      // Re-throw IyzicoApiError as-is (constructed from response fields, no card data).
      if (err instanceof IyzicoApiError) throw err;
      // For any other thrown error (e.g. transport-level), strip card secrets defensively.
      // We intentionally do NOT echo the raw error message because some libraries include
      // the outgoing request body in error text.
      throw new Error('Iyzico subscription initialize failed');
    }
  },
};
