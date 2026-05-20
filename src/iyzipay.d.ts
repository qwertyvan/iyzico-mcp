declare module 'iyzipay' {
  type IyzicoCallback<T> = (err: Error | null, result: T) => void;

  export interface IyzicoBaseResponse {
    status: 'success' | 'failure';
    errorCode?: string;
    errorMessage?: string;
    errorGroup?: string;
    locale: string;
    systemTime: number;
    conversationId?: string;
  }

  export interface BinNumberRetrieveRequest {
    locale?: 'tr' | 'en';
    conversationId?: string;
    binNumber: string;
  }

  export interface BinNumberRetrieveResponse extends IyzicoBaseResponse {
    binNumber?: string;
    cardType?: string;
    cardAssociation?: string;
    cardFamily?: string;
    bankName?: string;
    bankCode?: number;
    commercial?: number;
  }

  export interface BinNumberResource {
    retrieve(
      request: BinNumberRetrieveRequest,
      cb: IyzicoCallback<BinNumberRetrieveResponse>,
    ): void;
  }

  export interface IyzipayConfig {
    apiKey: string;
    secretKey: string;
    uri: string;
  }

  class Iyzipay {
    constructor(config: IyzipayConfig);
    binNumber: BinNumberResource;
  }

  namespace Iyzipay {
    const LOCALE: { TR: 'tr'; EN: 'en' };
    const CURRENCY: { TRY: 'TRY'; EUR: 'EUR'; USD: 'USD' };
  }

  export = Iyzipay;
}
