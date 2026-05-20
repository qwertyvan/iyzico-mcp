import { describe, expect, it, vi } from 'vitest';
import { IyzicoApiError, type IyzicoClient } from '../src/client.js';
import { createPaymentTool } from '../src/tools/createPayment.js';

function makeClient(response: Awaited<ReturnType<IyzicoClient['paymentCreate']>>): {
  client: IyzicoClient;
  spy: ReturnType<typeof vi.fn>;
} {
  const spy = vi.fn().mockResolvedValue(response);
  const unused = () => {
    throw new Error('unused');
  };
  return {
    spy,
    client: {
      binNumberRetrieve: unused,
      installmentInfoRetrieve: unused,
      paymentCreate: spy,
      paymentRetrieve: unused,
      cancelCreate: unused,
      refundCreate: unused,
      subscriptionInitialize: unused,
      subscriptionCancel: unused,
    },
  };
}

const validArgs = {
  price: '100.00',
  paidPrice: '100.00',
  currency: 'TRY' as const,
  installment: 1,
  basketId: 'B-1',
  paymentGroup: 'PRODUCT' as const,
  paymentCard: {
    cardHolderName: 'John Doe',
    cardNumber: '5528790000000008',
    expireYear: '30',
    expireMonth: '12',
    cvc: '123',
  },
  buyer: {
    id: 'buyer-1',
    name: 'John',
    surname: 'Doe',
    identityNumber: '74300864791',
    email: 'john@example.com',
    gsmNumber: '+905350000000',
    registrationAddress: 'Nidakule Goztepe, Merdivenkoy Mah. Bora Sok. No:1',
    city: 'Istanbul',
    country: 'Turkey',
    zipCode: '34732',
    ip: '85.34.78.112',
  },
  shippingAddress: {
    address: 'Nidakule Goztepe, Merdivenkoy Mah. Bora Sok. No:1',
    contactName: 'Jane Doe',
    city: 'Istanbul',
    country: 'Turkey',
    zipCode: '34732',
  },
  billingAddress: {
    address: 'Nidakule Goztepe, Merdivenkoy Mah. Bora Sok. No:1',
    contactName: 'Jane Doe',
    city: 'Istanbul',
    country: 'Turkey',
    zipCode: '34732',
  },
  basketItems: [
    {
      id: 'item-1',
      name: 'Widget',
      category1: 'Accessories',
      itemType: 'PHYSICAL' as const,
      price: '100.00',
    },
  ],
  locale: 'tr' as const,
  conversationId: 'conv-1',
};

describe('iyzico_create_payment', () => {
  it('builds full request and maps response with one itemTransaction', async () => {
    const { client, spy } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1700000000,
      conversationId: 'conv-1',
      paymentId: '12345',
      paymentStatus: 'SUCCESS',
      fraudStatus: 1,
      price: '100.00',
      paidPrice: '100.00',
      currency: 'TRY',
      installment: 1,
      basketId: 'B-1',
      binNumber: '552879',
      lastFourDigits: '0008',
      cardType: 'CREDIT_CARD',
      cardAssociation: 'MASTER_CARD',
      cardFamily: 'Bonus',
      authCode: '123456',
      hostReference: 'host-ref',
      itemTransactions: [
        {
          itemId: 'item-1',
          paymentTransactionId: 'ptx-1',
          transactionStatus: 2,
          price: '100.00',
          paidPrice: '100.00',
          merchantCommissionRateAmount: '0',
          iyziCommissionRateAmount: '2.50',
          iyziCommissionFee: '0.25',
        },
      ],
    });

    const out = await createPaymentTool.handler(validArgs, { client });

    expect(spy).toHaveBeenCalledTimes(1);
    const callArg = spy.mock.calls[0][0];
    expect(callArg).toMatchObject({
      locale: 'tr',
      conversationId: 'conv-1',
      price: '100.00',
      paidPrice: '100.00',
      currency: 'TRY',
      installment: 1,
      basketId: 'B-1',
      paymentGroup: 'PRODUCT',
      paymentCard: {
        cardHolderName: 'John Doe',
        cardNumber: '5528790000000008',
        expireYear: '30',
        expireMonth: '12',
        cvc: '123',
      },
    });
    expect(callArg.basketItems).toHaveLength(1);
    expect(callArg.basketItems[0]).toMatchObject({
      id: 'item-1',
      name: 'Widget',
      category1: 'Accessories',
      itemType: 'PHYSICAL',
      price: '100.00',
    });

    expect(out).toEqual({
      paymentId: '12345',
      paymentStatus: 'SUCCESS',
      fraudStatus: 1,
      price: '100.00',
      paidPrice: '100.00',
      currency: 'TRY',
      installment: 1,
      basketId: 'B-1',
      binNumber: '552879',
      lastFourDigits: '0008',
      cardType: 'CREDIT_CARD',
      cardAssociation: 'MASTER_CARD',
      cardFamily: 'Bonus',
      authCode: '123456',
      hostReference: 'host-ref',
      itemTransactions: [
        {
          itemId: 'item-1',
          paymentTransactionId: 'ptx-1',
          transactionStatus: 2,
          price: '100.00',
          paidPrice: '100.00',
          merchantCommissionRateAmount: '0',
          iyziCommissionRateAmount: '2.50',
          iyziCommissionFee: '0.25',
        },
      ],
      conversationId: 'conv-1',
    });
  });

  it('throws IyzicoApiError on failure response', async () => {
    const { client } = makeClient({
      status: 'failure',
      locale: 'tr',
      systemTime: 1,
      errorCode: '10005',
      errorMessage: 'Geçersiz işlem',
      errorGroup: 'NOT_SUCCESS',
    });

    await expect(createPaymentTool.handler(validArgs, { client })).rejects.toBeInstanceOf(
      IyzicoApiError,
    );
  });

  it('rejects an invalid (too short) card number', async () => {
    const { client } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1,
    });

    const badArgs = {
      ...validArgs,
      paymentCard: { ...validArgs.paymentCard, cardNumber: '12345' },
    };

    await expect(createPaymentTool.handler(badArgs, { client })).rejects.toThrow(/cardNumber/);
  });

  it('rejects empty basketItems', async () => {
    const { client } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1,
    });

    const badArgs = { ...validArgs, basketItems: [] };

    await expect(createPaymentTool.handler(badArgs, { client })).rejects.toThrow(
      /at least one item/,
    );
  });

  it('does not leak the card number in the thrown error on failure', async () => {
    const { client } = makeClient({
      status: 'failure',
      locale: 'tr',
      systemTime: 1,
      errorCode: '10005',
      errorMessage: 'Geçersiz işlem',
      errorGroup: 'NOT_SUCCESS',
    });

    const cardNumber = validArgs.paymentCard.cardNumber;
    try {
      await createPaymentTool.handler(validArgs, { client });
      throw new Error('expected handler to throw');
    } catch (e) {
      const err = e as Error;
      expect(err).toBeInstanceOf(IyzicoApiError);
      expect(err.message).not.toContain(cardNumber);
      expect(err.message).not.toContain(validArgs.paymentCard.cvc);
    }
  });
});
