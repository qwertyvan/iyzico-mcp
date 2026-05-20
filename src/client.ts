import Iyzipay from 'iyzipay';
import type { BinNumberRetrieveRequest, BinNumberRetrieveResponse } from 'iyzipay';
import type { Env } from './env.js';

export class IyzicoApiError extends Error {
  readonly errorCode: string | undefined;
  readonly errorGroup: string | undefined;
  readonly conversationId: string | undefined;

  constructor(params: {
    message: string;
    errorCode?: string;
    errorGroup?: string;
    conversationId?: string;
  }) {
    super(params.message);
    this.name = 'IyzicoApiError';
    this.errorCode = params.errorCode;
    this.errorGroup = params.errorGroup;
    this.conversationId = params.conversationId;
  }
}

export interface IyzicoClient {
  binNumberRetrieve(req: BinNumberRetrieveRequest): Promise<BinNumberRetrieveResponse>;
}

export function createClient(env: Env): IyzicoClient {
  const iyzipay = new Iyzipay({
    apiKey: env.apiKey,
    secretKey: env.secretKey,
    uri: env.baseUrl,
  });

  return {
    binNumberRetrieve: (req) =>
      new Promise((resolve, reject) => {
        iyzipay.binNumber.retrieve(req, (err, result) => {
          if (err) {
            reject(err);
            return;
          }
          resolve(result);
        });
      }),
  };
}

export function assertOk<T extends { status: 'success' | 'failure' }>(
  response: T & {
    errorCode?: string;
    errorMessage?: string;
    errorGroup?: string;
    conversationId?: string;
  },
): asserts response is T & { status: 'success' } {
  if (response.status !== 'success') {
    throw new IyzicoApiError({
      message: response.errorMessage ?? 'Iyzico request failed',
      errorCode: response.errorCode,
      errorGroup: response.errorGroup,
      conversationId: response.conversationId,
    });
  }
}
