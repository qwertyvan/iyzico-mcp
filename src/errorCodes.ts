export interface IyzicoErrorHint {
  /** English explanation of what the code means */
  meaning: string;
  /** Suggested next step */
  remediation?: string;
}

/**
 * Best-effort mapping of common Iyzico error codes to English hints.
 *
 * Hints are advisory only — Iyzico's authoritative `errorMessage`
 * (already locale-aware) is still preserved on the error. Codes not
 * in this map fall back to errorMessage only.
 *
 * Source: https://dev.iyzipay.com — contributions welcome to extend
 * this seed list.
 */
export const IYZICO_ERROR_HINTS: Record<string, IyzicoErrorHint> = {
  '1': {
    meaning: 'Generic system error on the Iyzico side',
    remediation: 'Retry; if persistent, check the Iyzico status page',
  },
  '5': {
    meaning: 'Invalid signature or authentication failure',
    remediation:
      'Verify IYZICO_API_KEY and IYZICO_SECRET_KEY match the targeted environment (sandbox vs prod)',
  },
  '10005': {
    meaning: 'Invalid signature',
    remediation: 'Same as code 5 — check credentials and IYZICO_BASE_URL',
  },
  '10012': {
    meaning: 'Invalid card number',
    remediation: 'Verify cardNumber length (12-19 digits) and Luhn validity',
  },
  '10051': {
    meaning: 'Insufficient funds',
    remediation: 'Card was declined for low balance; try another card',
  },
  '10054': { meaning: 'Card limit exceeded' },
  '10057': {
    meaning: 'Card not enabled for online (e-commerce) transactions',
    remediation: 'Cardholder must enable internet/online use via their banking app',
  },
  '10058': { meaning: 'Card not allowed for the requested installment count' },
  '10081': {
    meaning: 'Card requires 3D Secure',
    remediation: 'This card cannot be charged via non-3DS flow; 3DS support is planned for v0.2+',
  },
  '10093': {
    meaning: 'Card expired',
    remediation: 'Update expireMonth/expireYear or use a different card',
  },
  '10208': {
    meaning: 'Invalid card — not a valid bank card',
    remediation: 'Verify the card number is correct and active',
  },
};

export function lookupErrorHint(errorCode: string | undefined): IyzicoErrorHint | undefined {
  if (!errorCode) return undefined;
  return IYZICO_ERROR_HINTS[errorCode];
}
