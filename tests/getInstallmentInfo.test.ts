import { describe, expect, it, vi } from 'vitest';
import { IyzicoApiError, type IyzicoClient } from '../src/client.js';
import { getInstallmentInfoTool } from '../src/tools/getInstallmentInfo.js';

function makeClient(response: Awaited<ReturnType<IyzicoClient['installmentInfoRetrieve']>>): {
  client: IyzicoClient;
  spy: ReturnType<typeof vi.fn>;
} {
  const spy = vi.fn().mockResolvedValue(response);
  return {
    spy,
    client: { installmentInfoRetrieve: spy } as unknown as IyzicoClient,
  };
}

describe('iyzico_get_installment_info', () => {
  it('maps a multi-detail response correctly', async () => {
    const { client, spy } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1700000000,
      conversationId: 'abc',
      installmentDetails: [
        {
          binNumber: '554960',
          price: '100.00',
          cardType: 'CREDIT_CARD',
          cardAssociation: 'MASTER_CARD',
          cardFamilyName: 'Bonus',
          bankName: 'Garanti Bankası',
          bankCode: 62,
          force3ds: 0,
          forceCvc: 0,
          commercial: 0,
          installmentPrices: [
            {
              installmentNumber: 1,
              installmentPrice: '100.00',
              totalPrice: '100.00',
            },
            {
              installmentNumber: 3,
              installmentPrice: '33.34',
              totalPrice: '100.02',
            },
            {
              installmentNumber: 6,
              installmentPrice: '16.67',
              totalPrice: '100.02',
            },
          ],
        },
      ],
    });

    const out = await getInstallmentInfoTool.handler(
      {
        binNumber: '554960',
        price: '100.00',
        currency: 'TRY',
        locale: 'tr',
        conversationId: 'abc',
      },
      { client },
    );

    expect(spy).toHaveBeenCalledWith({
      binNumber: '554960',
      price: '100.00',
      currency: 'TRY',
      locale: 'tr',
      conversationId: 'abc',
    });
    expect(out).toEqual({
      installmentDetails: [
        {
          binNumber: '554960',
          cardType: 'CREDIT_CARD',
          cardAssociation: 'MASTER_CARD',
          cardFamilyName: 'Bonus',
          bankName: 'Garanti Bankası',
          force3ds: false,
          commercial: false,
          installmentPrices: [
            {
              installmentNumber: 1,
              installmentPrice: '100.00',
              totalPrice: '100.00',
            },
            {
              installmentNumber: 3,
              installmentPrice: '33.34',
              totalPrice: '100.02',
            },
            {
              installmentNumber: 6,
              installmentPrice: '16.67',
              totalPrice: '100.02',
            },
          ],
        },
      ],
      conversationId: 'abc',
    });
  });

  it('defaults locale to tr when omitted', async () => {
    const { client, spy } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1,
      installmentDetails: [],
    });

    await getInstallmentInfoTool.handler({ binNumber: '454671', price: '50' }, { client });

    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({ binNumber: '454671', price: '50', locale: 'tr' }),
    );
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
      getInstallmentInfoTool.handler({ binNumber: '554960', price: '100.00' }, { client }),
    ).rejects.toBeInstanceOf(IyzicoApiError);
  });

  it('rejects invalid BIN format', async () => {
    const { client } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1,
      installmentDetails: [],
    });

    await expect(
      getInstallmentInfoTool.handler({ binNumber: 'abcd', price: '100.00' }, { client }),
    ).rejects.toThrow(/6 to 8 digits/);
  });

  it('rejects invalid price format', async () => {
    const { client } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1,
      installmentDetails: [],
    });

    await expect(
      getInstallmentInfoTool.handler({ binNumber: '554960', price: '100.123' }, { client }),
    ).rejects.toThrow(/decimal string/);
  });
});
