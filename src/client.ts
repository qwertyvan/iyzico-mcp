import Iyzipay from 'iyzipay';
import type {
  BinNumberRetrieveRequest,
  BinNumberRetrieveResponse,
  CancelCreateRequest,
  CancelResponse,
  InstallmentInfoRetrieveRequest,
  InstallmentInfoRetrieveResponse,
  IyzicoBaseResponse,
  PaymentCreateRequest,
  PaymentResponse,
  PaymentRetrieveRequest,
  RefundCreateRequest,
  RefundResponse,
  SubscriptionCancelRequest,
  SubscriptionInitializeRequest,
  SubscriptionInitializeResponse,
} from 'iyzipay';
import type { Env } from './env.js';
import { type IyzicoErrorHint, lookupErrorHint } from './errorCodes.js';

export class IyzicoApiError extends Error {
  readonly errorCode: string | undefined;
  readonly errorGroup: string | undefined;
  readonly conversationId: string | undefined;
  readonly hint: IyzicoErrorHint | undefined;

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
    this.hint = lookupErrorHint(params.errorCode);
  }
}

export interface IyzicoClient {
  binNumberRetrieve(req: BinNumberRetrieveRequest): Promise<BinNumberRetrieveResponse>;
  installmentInfoRetrieve(
    req: InstallmentInfoRetrieveRequest,
  ): Promise<InstallmentInfoRetrieveResponse>;
  paymentCreate(req: PaymentCreateRequest): Promise<PaymentResponse>;
  paymentRetrieve(req: PaymentRetrieveRequest): Promise<PaymentResponse>;
  cancelCreate(req: CancelCreateRequest): Promise<CancelResponse>;
  refundCreate(req: RefundCreateRequest): Promise<RefundResponse>;
  subscriptionInitialize(
    req: SubscriptionInitializeRequest,
  ): Promise<SubscriptionInitializeResponse>;
  subscriptionCancel(req: SubscriptionCancelRequest): Promise<IyzicoBaseResponse>;
}

function promisify<TReq, TRes>(
  fn: (req: TReq, cb: (err: Error | null, res: TRes) => void) => void,
): (req: TReq) => Promise<TRes> {
  return (req) =>
    new Promise((resolve, reject) => {
      fn(req, (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
}

export function createClient(env: Env): IyzicoClient {
  const iyzipay = new Iyzipay({
    apiKey: env.apiKey,
    secretKey: env.secretKey,
    uri: env.baseUrl,
  });

  return {
    binNumberRetrieve: promisify(iyzipay.binNumber.retrieve.bind(iyzipay.binNumber)),
    installmentInfoRetrieve: promisify(
      iyzipay.installmentInfo.retrieve.bind(iyzipay.installmentInfo),
    ),
    paymentCreate: promisify(iyzipay.payment.create.bind(iyzipay.payment)),
    paymentRetrieve: promisify(iyzipay.payment.retrieve.bind(iyzipay.payment)),
    cancelCreate: promisify(iyzipay.cancel.create.bind(iyzipay.cancel)),
    refundCreate: promisify(iyzipay.refund.create.bind(iyzipay.refund)),
    subscriptionInitialize: promisify(iyzipay.subscription.initialize.bind(iyzipay.subscription)),
    subscriptionCancel: promisify(iyzipay.subscription.cancel.bind(iyzipay.subscription)),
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
