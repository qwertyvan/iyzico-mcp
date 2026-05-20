import { describe, expect, it, vi } from 'vitest';
import { IyzicoApiError, type IyzicoClient } from '../src/client.js';
import { createSubscriptionTool } from '../src/tools/createSubscription.js';

function makeClient(response: Awaited<ReturnType<IyzicoClient['subscriptionInitialize']>>): {
  client: IyzicoClient;
  spy: ReturnType<typeof vi.fn>;
} {
  const spy = vi.fn().mockResolvedValue(response);
  return {
    spy,
    client: { subscriptionInitialize: spy } as unknown as IyzicoClient,
  };
}

const validArgs = {
  pricingPlanReferenceCode: 'plan_ref_abc',
  subscriptionInitialStatus: 'ACTIVE' as const,
  paymentCard: {
    cardHolderName: 'Ada Lovelace',
    cardNumber: '5528790000000008',
    expireYear: '2030',
    expireMonth: '12',
    cvc: '123',
  },
  customer: {
    name: 'Ada',
    surname: 'Lovelace',
    email: 'ada@example.com',
    billingAddress: {
      address: '1 Tower Rd',
      contactName: 'Ada Lovelace',
      city: 'Istanbul',
      country: 'Turkey',
    },
  },
  conversationId: 'sub-1',
};

describe('iyzico_create_subscription', () => {
  it('maps response.data fields to the flat output', async () => {
    const { client, spy } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1700000000,
      conversationId: 'sub-1',
      data: {
        referenceCode: 'sub_ref_1',
        parentReferenceCode: 'parent_ref_1',
        pricingPlanReferenceCode: 'plan_ref_abc',
        customerReferenceCode: 'cust_ref_1',
        subscriptionStatus: 'ACTIVE',
        startDate: 1700000001,
        trialDays: 0,
        trialStartDate: undefined,
        trialEndDate: undefined,
        createdDate: 1700000000,
      },
    });

    const out = await createSubscriptionTool.handler(validArgs, { client });

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({
        pricingPlanReferenceCode: 'plan_ref_abc',
        subscriptionInitialStatus: 'ACTIVE',
        locale: 'tr',
        conversationId: 'sub-1',
        paymentCard: expect.objectContaining({
          cardNumber: '5528790000000008',
          cvc: '123',
        }),
        customer: expect.objectContaining({
          email: 'ada@example.com',
          billingAddress: expect.objectContaining({ city: 'Istanbul' }),
        }),
      }),
    );

    expect(out).toEqual({
      subscriptionReferenceCode: 'sub_ref_1',
      parentReferenceCode: 'parent_ref_1',
      pricingPlanReferenceCode: 'plan_ref_abc',
      customerReferenceCode: 'cust_ref_1',
      subscriptionStatus: 'ACTIVE',
      startDate: 1700000001,
      trialDays: 0,
      trialStartDate: undefined,
      trialEndDate: undefined,
      createdDate: 1700000000,
      conversationId: 'sub-1',
    });
  });

  it('throws IyzicoApiError on failure response', async () => {
    const { client } = makeClient({
      status: 'failure',
      locale: 'tr',
      systemTime: 1,
      errorCode: '200001',
      errorMessage: 'Pricing plan not found',
      errorGroup: 'NOT_FOUND',
    });

    await expect(createSubscriptionTool.handler(validArgs, { client })).rejects.toBeInstanceOf(
      IyzicoApiError,
    );
  });

  it('rejects when pricingPlanReferenceCode is missing', async () => {
    const { client } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1,
    });

    const { pricingPlanReferenceCode: _omit, ...missing } = validArgs;

    await expect(createSubscriptionTool.handler(missing as never, { client })).rejects.toThrow();
  });

  it('rejects invalid customer email', async () => {
    const { client } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1,
    });

    await expect(
      createSubscriptionTool.handler(
        {
          ...validArgs,
          customer: { ...validArgs.customer, email: 'not-an-email' },
        },
        { client },
      ),
    ).rejects.toThrow();
  });

  it('does not leak cardNumber in failure-path error messages', async () => {
    const cardNumber = '5528790000000008';

    // Case A: transport-style rejection — the client itself throws.
    const transportClient: IyzicoClient = {
      subscriptionInitialize: vi
        .fn()
        .mockRejectedValue(new Error(`upstream HTTP 500: body cardNumber=${cardNumber}`)),
    } as unknown as IyzicoClient;

    await expect(
      createSubscriptionTool.handler(validArgs, { client: transportClient }),
    ).rejects.toSatisfy((e: unknown) => {
      const msg = e instanceof Error ? e.message : String(e);
      return !msg.includes(cardNumber);
    });

    // Case B: Iyzico failure response — handler maps to IyzicoApiError, which
    // is constructed from response fields only and must not contain the card.
    const { client: apiFailClient } = makeClient({
      status: 'failure',
      locale: 'tr',
      systemTime: 1,
      errorCode: '10051',
      errorMessage: 'Card declined',
      errorGroup: 'BUSINESS',
    });

    await expect(
      createSubscriptionTool.handler(validArgs, { client: apiFailClient }),
    ).rejects.toSatisfy((e: unknown) => {
      const msg = e instanceof Error ? e.message : String(e);
      return !msg.includes(cardNumber);
    });
  });
});
