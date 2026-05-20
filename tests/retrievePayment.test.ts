import { describe, expect, it, vi } from 'vitest';
import { IyzicoApiError, type IyzicoClient } from '../src/client.js';
import { retrievePaymentTool } from '../src/tools/retrievePayment.js';

function makeClient(response: Awaited<ReturnType<IyzicoClient['paymentRetrieve']>>): {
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
      paymentRetrieve: spy,
      binNumberRetrieve: unused,
      installmentInfoRetrieve: unused,
      paymentCreate: unused,
      cancelCreate: unused,
      refundCreate: unused,
      subscriptionInitialize: unused,
      subscriptionCancel: unused,
    } as unknown as IyzicoClient,
  };
}

describe('iyzico_retrieve_payment', () => {
  it('maps a full payment with item transactions', async () => {
    const { client, spy } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1700000000,
      conversationId: 'retrieve-conv-1',
      paymentId: 'PAY-123',
      paymentStatus: 'SUCCESS',
      fraudStatus: 1,
      price: '100.0',
      paidPrice: '110.0',
      currency: 'TRY',
      installment: 1,
      basketId: 'B-1',
      binNumber: '554960',
      lastFourDigits: '0008',
      cardType: 'CREDIT_CARD',
      cardAssociation: 'MASTER_CARD',
      cardFamily: 'Bonus',
      authCode: '123456',
      hostReference: 'HOST-REF',
      phase: 'AUTH',
      itemTransactions: [
        {
          itemId: 'item-1',
          paymentTransactionId: 'txn-1',
          transactionStatus: 2,
          price: '60.0',
          paidPrice: '66.0',
        },
        {
          itemId: 'item-2',
          paymentTransactionId: 'txn-2',
          transactionStatus: 2,
          price: '40.0',
          paidPrice: '44.0',
        },
      ],
    });

    const out = await retrievePaymentTool.handler(
      {
        paymentId: 'PAY-123',
        paymentConversationId: 'orig-conv',
        locale: 'tr',
        conversationId: 'retrieve-conv-1',
      },
      { client },
    );

    expect(spy).toHaveBeenCalledWith({
      paymentId: 'PAY-123',
      paymentConversationId: 'orig-conv',
      locale: 'tr',
      conversationId: 'retrieve-conv-1',
    });
    expect(out).toEqual({
      paymentId: 'PAY-123',
      paymentStatus: 'SUCCESS',
      fraudStatus: 1,
      price: '100.0',
      paidPrice: '110.0',
      currency: 'TRY',
      installment: 1,
      basketId: 'B-1',
      binNumber: '554960',
      lastFourDigits: '0008',
      cardType: 'CREDIT_CARD',
      cardAssociation: 'MASTER_CARD',
      cardFamily: 'Bonus',
      authCode: '123456',
      hostReference: 'HOST-REF',
      phase: 'AUTH',
      itemTransactions: [
        {
          itemId: 'item-1',
          paymentTransactionId: 'txn-1',
          transactionStatus: 2,
          price: '60.0',
          paidPrice: '66.0',
        },
        {
          itemId: 'item-2',
          paymentTransactionId: 'txn-2',
          transactionStatus: 2,
          price: '40.0',
          paidPrice: '44.0',
        },
      ],
      conversationId: 'retrieve-conv-1',
    });
  });

  it('throws IyzicoApiError on failure response', async () => {
    const { client } = makeClient({
      status: 'failure',
      locale: 'tr',
      systemTime: 1,
      errorCode: '1000',
      errorMessage: 'Sistemsel hata',
      errorGroup: 'SYSTEM',
    });

    await expect(
      retrievePaymentTool.handler({ paymentId: 'PAY-123' }, { client }),
    ).rejects.toBeInstanceOf(IyzicoApiError);
  });

  it('rejects when paymentId is missing', async () => {
    const { client } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1,
    });

    await expect(
      retrievePaymentTool.handler({} as { paymentId: string }, { client }),
    ).rejects.toThrow();
  });

  it('passes through paymentConversationId when supplied', async () => {
    const { client, spy } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1,
      paymentId: 'PAY-XYZ',
    });

    await retrievePaymentTool.handler(
      { paymentId: 'PAY-XYZ', paymentConversationId: 'original-conv-42' },
      { client },
    );

    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({
        paymentId: 'PAY-XYZ',
        paymentConversationId: 'original-conv-42',
      }),
    );
  });
});
