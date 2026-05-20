import { describe, expect, it, vi } from 'vitest';
import { IyzicoApiError, type IyzicoClient } from '../src/client.js';
import { cancelSubscriptionTool } from '../src/tools/cancelSubscription.js';

function makeClient(response: Awaited<ReturnType<IyzicoClient['subscriptionCancel']>>): {
  client: IyzicoClient;
  spy: ReturnType<typeof vi.fn>;
} {
  const spy = vi.fn().mockResolvedValue(response);
  return {
    spy,
    client: { subscriptionCancel: spy } as unknown as IyzicoClient,
  };
}

describe('iyzico_cancel_subscription', () => {
  it('returns cancelled status on success', async () => {
    const { client, spy } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1700000000,
      conversationId: 'conv-1',
    });

    const out = await cancelSubscriptionTool.handler(
      {
        subscriptionReferenceCode: 'sub-ref-123',
        locale: 'tr',
        conversationId: 'conv-1',
      },
      { client },
    );

    expect(spy).toHaveBeenCalledWith({
      subscriptionReferenceCode: 'sub-ref-123',
      locale: 'tr',
      conversationId: 'conv-1',
    });
    expect(out).toEqual({
      status: 'cancelled',
      subscriptionReferenceCode: 'sub-ref-123',
      conversationId: 'conv-1',
    });
  });

  it('throws IyzicoApiError on failure response', async () => {
    const { client } = makeClient({
      status: 'failure',
      locale: 'tr',
      systemTime: 1,
      errorCode: '200001',
      errorMessage: 'Subscription not found',
      errorGroup: 'NOT_FOUND',
    });

    await expect(
      cancelSubscriptionTool.handler({ subscriptionReferenceCode: 'missing-ref' }, { client }),
    ).rejects.toBeInstanceOf(IyzicoApiError);
  });

  it('rejects missing subscriptionReferenceCode', async () => {
    const { client } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1,
    });

    await expect(cancelSubscriptionTool.handler({} as never, { client })).rejects.toThrow();
  });
});
