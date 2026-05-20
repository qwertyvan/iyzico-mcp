import { describe, expect, it, vi } from 'vitest';
import { IyzicoApiError, type IyzicoClient } from '../src/client.js';
import { binInquiryTool } from '../src/tools/binInquiry.js';

function makeClient(response: Awaited<ReturnType<IyzicoClient['binNumberRetrieve']>>): {
  client: IyzicoClient;
  spy: ReturnType<typeof vi.fn>;
} {
  const spy = vi.fn().mockResolvedValue(response);
  return {
    spy,
    client: { binNumberRetrieve: spy },
  };
}

describe('iyzico_bin_inquiry', () => {
  it('maps a successful response to a flat object', async () => {
    const { client, spy } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1700000000,
      conversationId: 'abc',
      binNumber: '554960',
      cardType: 'CREDIT_CARD',
      cardAssociation: 'MASTER_CARD',
      cardFamily: 'Bonus',
      bankName: 'Garanti Bankası',
      bankCode: 62,
      commercial: 0,
    });

    const out = await binInquiryTool.handler(
      { binNumber: '554960', locale: 'tr', conversationId: 'abc' },
      { client },
    );

    expect(spy).toHaveBeenCalledWith({
      binNumber: '554960',
      locale: 'tr',
      conversationId: 'abc',
    });
    expect(out).toEqual({
      binNumber: '554960',
      cardType: 'CREDIT_CARD',
      cardAssociation: 'MASTER_CARD',
      cardFamily: 'Bonus',
      bankName: 'Garanti Bankası',
      bankCode: 62,
      commercial: false,
      conversationId: 'abc',
    });
  });

  it('defaults locale to tr when omitted', async () => {
    const { client, spy } = makeClient({
      status: 'success',
      locale: 'tr',
      systemTime: 1,
    });

    await binInquiryTool.handler({ binNumber: '454671' }, { client });

    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({ binNumber: '454671', locale: 'tr' }),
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
      binInquiryTool.handler({ binNumber: '554960' }, { client }),
    ).rejects.toBeInstanceOf(IyzicoApiError);
  });

  it('rejects invalid BIN format', async () => {
    const { client } = makeClient({ status: 'success', locale: 'tr', systemTime: 1 });

    await expect(binInquiryTool.handler({ binNumber: 'abcd' }, { client })).rejects.toThrow(
      /6 to 8 digits/,
    );
  });
});
