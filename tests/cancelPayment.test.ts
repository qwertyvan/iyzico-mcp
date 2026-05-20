import { describe, expect, it, vi } from 'vitest';
import { IyzicoApiError, type IyzicoClient } from '../src/client.js';
import { cancelPaymentTool } from '../src/tools/cancelPayment.js';

function makeClient(response: Awaited<ReturnType<IyzicoClient['cancelCreate']>>): {
  client: IyzicoClient;
  spy: ReturnType<typeof vi.fn>;
} {
  const spy = vi.fn().mockResolvedValue(response);
  return {
    spy,
    client: { cancelCreate: spy } as unknown as IyzicoClient,
  };
}

describe('iyzico_cancel_payment', () => {
  it('maps a successful response to a flat object', async () => {
    const { client, spy } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1700000000,
      conversationId: 'conv-1',
      paymentId: 'pay-123',
      price: '12.34',
      currency: 'TRY',
      authCode: '987654',
      hostReference: 'host-ref-1',
    });

    const out = await cancelPaymentTool.handler(
      {
        paymentId: 'pay-123',
        ip: '85.34.78.112',
        reason: 'BUYER_REQUEST',
        description: 'customer changed mind',
        locale: 'tr',
        conversationId: 'conv-1',
      },
      { client },
    );

    expect(spy).toHaveBeenCalledWith({
      paymentId: 'pay-123',
      ip: '85.34.78.112',
      reason: 'BUYER_REQUEST',
      description: 'customer changed mind',
      locale: 'tr',
      conversationId: 'conv-1',
    });
    expect(out).toEqual({
      paymentId: 'pay-123',
      price: '12.34',
      currency: 'TRY',
      authCode: '987654',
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
      errorMessage: 'Payment cannot be cancelled',
      errorGroup: 'NOT_AVAILABLE',
    });

    await expect(
      cancelPaymentTool.handler({ paymentId: 'pay-123', ip: '85.34.78.112' }, { client }),
    ).rejects.toBeInstanceOf(IyzicoApiError);
  });

  it('rejects missing paymentId', async () => {
    const { client } = makeClient({ status: 'success', locale: 'tr', systemTime: 1 });

    await expect(
      cancelPaymentTool.handler(
        { ip: '85.34.78.112' } as unknown as { paymentId: string; ip: string },
        { client },
      ),
    ).rejects.toThrow();
  });

  it('rejects missing ip', async () => {
    const { client } = makeClient({ status: 'success', locale: 'tr', systemTime: 1 });

    await expect(
      cancelPaymentTool.handler(
        { paymentId: 'pay-123' } as unknown as { paymentId: string; ip: string },
        { client },
      ),
    ).rejects.toThrow();
  });

  it('rejects invalid reason', async () => {
    const { client } = makeClient({ status: 'success', locale: 'tr', systemTime: 1 });

    await expect(
      cancelPaymentTool.handler(
        {
          paymentId: 'pay-123',
          ip: '85.34.78.112',
          reason: 'NOT_A_REAL_REASON',
        } as unknown as { paymentId: string; ip: string },
        { client },
      ),
    ).rejects.toThrow();
  });
});
