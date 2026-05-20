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

  // -- bin number --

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

  // -- installment info --

  export interface InstallmentInfoRetrieveRequest {
    locale?: 'tr' | 'en';
    conversationId?: string;
    binNumber: string;
    price: string;
    currency?: string;
  }

  export interface IyzicoInstallmentPrice {
    installmentPrice: string;
    totalPrice: string;
    installmentNumber: number;
  }

  export interface IyzicoInstallmentDetail {
    binNumber?: string;
    price?: string;
    cardType?: string;
    cardAssociation?: string;
    cardFamilyName?: string;
    force3ds?: number;
    bankCode?: number;
    bankName?: string;
    forceCvc?: number;
    commercial?: number;
    installmentPrices: IyzicoInstallmentPrice[];
  }

  export interface InstallmentInfoRetrieveResponse extends IyzicoBaseResponse {
    installmentDetails?: IyzicoInstallmentDetail[];
  }

  export interface InstallmentInfoResource {
    retrieve(
      request: InstallmentInfoRetrieveRequest,
      cb: IyzicoCallback<InstallmentInfoRetrieveResponse>,
    ): void;
  }

  // -- payment (create + retrieve) --

  export interface IyzicoPaymentCardInput {
    cardHolderName: string;
    cardNumber: string;
    expireYear: string;
    expireMonth: string;
    cvc: string;
    registerCard?: 0 | 1;
  }

  export interface IyzicoBuyerInput {
    id: string;
    name: string;
    surname: string;
    identityNumber: string;
    email: string;
    gsmNumber?: string;
    registrationDate?: string;
    lastLoginDate?: string;
    registrationAddress: string;
    city: string;
    country: string;
    zipCode?: string;
    ip: string;
  }

  export interface IyzicoAddressInput {
    address: string;
    zipCode?: string;
    contactName: string;
    city: string;
    country: string;
  }

  export interface IyzicoBasketItemInput {
    id: string;
    name: string;
    category1: string;
    category2?: string;
    itemType: 'PHYSICAL' | 'VIRTUAL';
    price: string;
  }

  export interface PaymentCreateRequest {
    locale?: 'tr' | 'en';
    conversationId?: string;
    price: string;
    paidPrice: string;
    currency: string;
    installment?: number;
    paymentChannel?: string;
    basketId?: string;
    paymentGroup?: 'PRODUCT' | 'LISTING' | 'SUBSCRIPTION';
    paymentCard: IyzicoPaymentCardInput;
    buyer: IyzicoBuyerInput;
    shippingAddress: IyzicoAddressInput;
    billingAddress: IyzicoAddressInput;
    basketItems: IyzicoBasketItemInput[];
    callbackUrl?: string;
  }

  export interface IyzicoItemTransaction {
    itemId?: string;
    paymentTransactionId?: string;
    transactionStatus?: number;
    price?: string;
    paidPrice?: string;
    merchantCommissionRate?: string;
    merchantCommissionRateAmount?: string;
    iyziCommissionRateAmount?: string;
    iyziCommissionFee?: string;
    blockageRate?: string;
    blockageRateAmountMerchant?: string;
    blockageRateAmountSubMerchant?: string;
    blockageResolvedDate?: string;
    subMerchantPrice?: string;
    subMerchantPayoutRate?: string;
    subMerchantPayoutAmount?: string;
    hostReference?: string;
  }

  export interface PaymentResponse extends IyzicoBaseResponse {
    paymentId?: string;
    paymentTransactionId?: string;
    price?: string;
    paidPrice?: string;
    currency?: string;
    installment?: number;
    basketId?: string;
    paymentStatus?: string;
    fraudStatus?: number;
    binNumber?: string;
    lastFourDigits?: string;
    cardType?: string;
    cardAssociation?: string;
    cardFamily?: string;
    authCode?: string;
    hostReference?: string;
    phase?: string;
    mdStatus?: number;
    itemTransactions?: IyzicoItemTransaction[];
  }

  export interface PaymentRetrieveRequest {
    locale?: 'tr' | 'en';
    conversationId?: string;
    paymentId: string;
    paymentConversationId?: string;
  }

  export interface PaymentResource {
    create(req: PaymentCreateRequest, cb: IyzicoCallback<PaymentResponse>): void;
    retrieve(req: PaymentRetrieveRequest, cb: IyzicoCallback<PaymentResponse>): void;
  }

  // -- cancel --

  export interface CancelCreateRequest {
    locale?: 'tr' | 'en';
    conversationId?: string;
    paymentId: string;
    ip: string;
    reason?: string;
    description?: string;
  }

  export interface CancelResponse extends IyzicoBaseResponse {
    paymentId?: string;
    price?: string;
    currency?: string;
    authCode?: string;
    hostReference?: string;
  }

  export interface CancelResource {
    create(req: CancelCreateRequest, cb: IyzicoCallback<CancelResponse>): void;
  }

  // -- refund --

  export interface RefundCreateRequest {
    locale?: 'tr' | 'en';
    conversationId?: string;
    paymentTransactionId: string;
    price: string;
    ip: string;
    currency?: string;
    reason?: string;
    description?: string;
  }

  export interface RefundResponse extends IyzicoBaseResponse {
    paymentId?: string;
    paymentTransactionId?: string;
    price?: string;
    currency?: string;
    authCode?: string;
    hostReference?: string;
  }

  export interface RefundResource {
    create(req: RefundCreateRequest, cb: IyzicoCallback<RefundResponse>): void;
  }

  // -- subscription --

  export interface IyzicoSubscriptionAddressInput {
    address: string;
    zipCode?: string;
    contactName: string;
    city: string;
    country: string;
    district?: string;
  }

  export interface IyzicoSubscriptionCustomerInput {
    name: string;
    surname: string;
    identityNumber?: string;
    email: string;
    gsmNumber?: string;
    billingAddress: IyzicoSubscriptionAddressInput;
    shippingAddress?: IyzicoSubscriptionAddressInput;
  }

  export interface IyzicoSubscriptionCardInput {
    cardHolderName: string;
    cardNumber: string;
    expireYear: string;
    expireMonth: string;
    cvc: string;
    registerConsumerCard?: boolean;
  }

  export interface SubscriptionInitializeRequest {
    locale?: 'tr' | 'en';
    conversationId?: string;
    pricingPlanReferenceCode: string;
    subscriptionInitialStatus?: 'ACTIVE' | 'PENDING';
    customer: IyzicoSubscriptionCustomerInput;
    paymentCard: IyzicoSubscriptionCardInput;
    callbackUrl?: string;
  }

  export interface IyzicoSubscriptionData {
    referenceCode?: string;
    parentReferenceCode?: string;
    pricingPlanReferenceCode?: string;
    customerReferenceCode?: string;
    subscriptionStatus?: string;
    trialDays?: number;
    trialStartDate?: number;
    trialEndDate?: number;
    createdDate?: number;
    startDate?: number;
  }

  export interface SubscriptionInitializeResponse extends IyzicoBaseResponse {
    data?: IyzicoSubscriptionData;
  }

  export interface SubscriptionCancelRequest {
    locale?: 'tr' | 'en';
    conversationId?: string;
    subscriptionReferenceCode: string;
  }

  export interface SubscriptionResource {
    initialize(
      req: SubscriptionInitializeRequest,
      cb: IyzicoCallback<SubscriptionInitializeResponse>,
    ): void;
    cancel(req: SubscriptionCancelRequest, cb: IyzicoCallback<IyzicoBaseResponse>): void;
  }

  // -- top-level client --

  export interface IyzipayConfig {
    apiKey: string;
    secretKey: string;
    uri: string;
  }

  class Iyzipay {
    constructor(config: IyzipayConfig);
    binNumber: BinNumberResource;
    installmentInfo: InstallmentInfoResource;
    payment: PaymentResource;
    cancel: CancelResource;
    refund: RefundResource;
    subscription: SubscriptionResource;
  }

  namespace Iyzipay {
    const LOCALE: { TR: 'tr'; EN: 'en' };
    const CURRENCY: { TRY: 'TRY'; EUR: 'EUR'; USD: 'USD' };
  }

  export = Iyzipay;
}
