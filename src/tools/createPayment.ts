import { z } from 'zod';
import { assertOk } from '../client.js';
import { conversationIdSchema, localeSchema } from '../schemas.js';
import type { ToolDef } from './types.js';

const decimalString = z
  .string()
  .regex(/^\d+(\.\d{1,2})?$/, 'must be a decimal string like "100" or "100.00"');

const addressShape = z.object({
  address: z.string().min(1),
  contactName: z.string().min(1),
  city: z.string().min(1),
  country: z.string().min(1),
  zipCode: z.string().optional(),
});

const inputShape = {
  price: decimalString,
  paidPrice: decimalString,
  currency: z.enum(['TRY', 'EUR', 'USD', 'GBP', 'IRR', 'NOK', 'RUB', 'CHF']).default('TRY'),
  installment: z.number().int().min(1).max(12).default(1),
  basketId: z.string().min(1).max(64).optional(),
  paymentGroup: z.enum(['PRODUCT', 'LISTING', 'SUBSCRIPTION']).default('PRODUCT'),
  paymentChannel: z.string().optional(),
  callbackUrl: z.string().url().optional(),
  paymentCard: z.object({
    cardHolderName: z.string().min(1),
    cardNumber: z.string().regex(/^\d{12,19}$/, 'cardNumber must be 12 to 19 digits'),
    expireYear: z.string().regex(/^\d{2,4}$/, 'expireYear must be 2 to 4 digits'),
    expireMonth: z.string().regex(/^\d{1,2}$/, 'expireMonth must be 1 to 2 digits'),
    cvc: z.string().regex(/^\d{3,4}$/, 'cvc must be 3 to 4 digits'),
    registerCard: z.union([z.literal(0), z.literal(1)]).optional(),
  }),
  buyer: z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    surname: z.string().min(1),
    identityNumber: z.string().min(1),
    email: z.string().email(),
    gsmNumber: z.string().optional(),
    registrationAddress: z.string().min(1),
    city: z.string().min(1),
    country: z.string().min(1),
    zipCode: z.string().optional(),
    ip: z.string().min(1),
  }),
  shippingAddress: addressShape,
  billingAddress: addressShape,
  basketItems: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        category1: z.string().min(1),
        category2: z.string().optional(),
        itemType: z.enum(['PHYSICAL', 'VIRTUAL']),
        price: decimalString,
      }),
    )
    .min(1, 'basketItems must contain at least one item'),
  locale: localeSchema.optional(),
  conversationId: conversationIdSchema,
};

const inputSchema = z.object(inputShape);

export const createPaymentTool: ToolDef<typeof inputShape> = {
  name: 'iyzico_create_payment',
  title: 'Create a non-3DS payment',
  description:
    'Charge a card for an order with buyer, billing/shipping addresses and basket items. ' +
    "Non-3DS (no redirect). Settlement happens on Iyzico's side.",
  inputSchema: inputShape,
  annotations: {
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: true,
  },
  handler: async (rawArgs, { client }) => {
    const args = inputSchema.parse(rawArgs);
    const response = await client.paymentCreate({
      locale: args.locale ?? 'tr',
      conversationId: args.conversationId,
      price: args.price,
      paidPrice: args.paidPrice,
      currency: args.currency,
      installment: args.installment,
      basketId: args.basketId,
      paymentGroup: args.paymentGroup,
      paymentChannel: args.paymentChannel,
      callbackUrl: args.callbackUrl,
      paymentCard: {
        cardHolderName: args.paymentCard.cardHolderName,
        cardNumber: args.paymentCard.cardNumber,
        expireYear: args.paymentCard.expireYear,
        expireMonth: args.paymentCard.expireMonth,
        cvc: args.paymentCard.cvc,
        registerCard: args.paymentCard.registerCard,
      },
      buyer: {
        id: args.buyer.id,
        name: args.buyer.name,
        surname: args.buyer.surname,
        identityNumber: args.buyer.identityNumber,
        email: args.buyer.email,
        gsmNumber: args.buyer.gsmNumber,
        registrationAddress: args.buyer.registrationAddress,
        city: args.buyer.city,
        country: args.buyer.country,
        zipCode: args.buyer.zipCode,
        ip: args.buyer.ip,
      },
      shippingAddress: {
        address: args.shippingAddress.address,
        contactName: args.shippingAddress.contactName,
        city: args.shippingAddress.city,
        country: args.shippingAddress.country,
        zipCode: args.shippingAddress.zipCode,
      },
      billingAddress: {
        address: args.billingAddress.address,
        contactName: args.billingAddress.contactName,
        city: args.billingAddress.city,
        country: args.billingAddress.country,
        zipCode: args.billingAddress.zipCode,
      },
      basketItems: args.basketItems.map((b) => ({
        id: b.id,
        name: b.name,
        category1: b.category1,
        category2: b.category2,
        itemType: b.itemType,
        price: b.price,
      })),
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
      itemTransactions:
        response.itemTransactions?.map((t) => ({
          itemId: t.itemId,
          paymentTransactionId: t.paymentTransactionId,
          transactionStatus: t.transactionStatus,
          price: t.price,
          paidPrice: t.paidPrice,
          merchantCommissionRateAmount: t.merchantCommissionRateAmount,
          iyziCommissionRateAmount: t.iyziCommissionRateAmount,
          iyziCommissionFee: t.iyziCommissionFee,
        })) ?? [],
      conversationId: response.conversationId,
    };
  },
};
