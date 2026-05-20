import { describe, expect, it, vi } from 'vitest';
import { IyzicoApiError, type IyzicoClient } from '../src/client.js';
import { refundPaymentTool } from '../src/tools/refundPayment.js';

function makeClient(response: Awaited<ReturnType<IyzicoClient['refundCreate']>>): {
  client: IyzicoClient;
  spy: ReturnType<typeof vi.fn>;
} {
  const spy = vi.fn().mockResolvedValue(response);
  return {
    spy,
    client: { refundCreate: spy } as unknown as IyzicoClient,
  };
}

describe('iyzico_refund_payment', () => {
  it('maps a successful partial refund response to a flat object', async () => {
    const { client, spy } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1700000000,
      conversationId: 'conv-1',
      paymentId: '17000000001',
      paymentTransactionId: 'txn-abc',
      price: '5.50',
      currency: 'TRY',
      authCode: '123456',
      hostReference: 'host-ref-1',
    });

    const out = await refundPaymentTool.handler(
      {
        paymentTransactionId: 'txn-abc',
        price: '5.50',
        ip: '192.168.1.1',
        reason: 'BUYER_REQUEST',
        description: 'partial refund',
        conversationId: 'conv-1',
      },
      { client },
    );

    expect(spy).toHaveBeenCalledWith({
      paymentTransactionId: 'txn-abc',
      price: '5.50',
      ip: '192.168.1.1',
      currency: 'TRY',
      reason: 'BUYER_REQUEST',
      description: 'partial refund',
      locale: 'tr',
      conversationId: 'conv-1',
    });
    expect(out).toEqual({
      paymentId: '17000000001',
      paymentTransactionId: 'txn-abc',
      price: '5.50',
      currency: 'TRY',
      authCode: '123456',
      hostReference: 'host-ref-1',
      conversationId: 'conv-1',
    });
  });

  it('throws IyzicoApiError on failure response', async () => {
    const { client } = makeClient({
      status: 'failure',
      locale: 'tr',
      systemTime: 1,
      errorCode: '10051',
      errorMessage: 'Iade tutarı geçersiz',
      errorGroup: 'INVALID_REQUEST',
    });

    await expect(
      refundPaymentTool.handler(
        {
          paymentTransactionId: 'txn-abc',
          price: '5.50',
          ip: '192.168.1.1',
        },
        { client },
      ),
    ).rejects.toBeInstanceOf(IyzicoApiError);
  });

  it('rejects when paymentTransactionId is missing', async () => {
    const { client } = makeClient({ status: 'success', locale: 'tr', systemTime: 1 });

    await expect(
      refundPaymentTool.handler(
        // @ts-expect-error intentional invalid input
        { price: '5.50', ip: '192.168.1.1' },
        { client },
      ),
    ).rejects.toThrow();
  });

  it('rejects invalid reason enum', async () => {
    const { client } = makeClient({ status: 'success', locale: 'tr', systemTime: 1 });

    await expect(
      refundPaymentTool.handler(
        {
          paymentTransactionId: 'txn-abc',
          price: '5.50',
          ip: '192.168.1.1',
          // @ts-expect-error invalid enum value
          reason: 'NOT_A_REAL_REASON',
        },
        { client },
      ),
    ).rejects.toThrow();
  });

  it('rejects when ip is absent', async () => {
    const { client } = makeClient({ status: 'success', locale: 'tr', systemTime: 1 });

    await expect(
      refundPaymentTool.handler(
        // @ts-expect-error ip is required
        { paymentTransactionId: 'txn-abc', price: '5.50' },
        { client },
      ),
    ).rejects.toThrow();
  });
});
