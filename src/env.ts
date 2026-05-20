const DEFAULT_SANDBOX_URL = 'https://sandbox-api.iyzipay.com';
const PROD_HOSTNAME = 'api.iyzipay.com';

export interface Env {
  apiKey: string;
  secretKey: string;
  baseUrl: string;
  isProd: boolean;
}

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const apiKey = source.IYZICO_API_KEY?.trim();
  const secretKey = source.IYZICO_SECRET_KEY?.trim();
  const baseUrl = source.IYZICO_BASE_URL?.trim() || DEFAULT_SANDBOX_URL;
  const allowProd = source.IYZICO_ALLOW_PROD === '1';

  if (!apiKey) {
    throw new Error('IYZICO_API_KEY is required');
  }
  if (!secretKey) {
    throw new Error('IYZICO_SECRET_KEY is required');
  }

  let parsed: URL;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new Error(`IYZICO_BASE_URL is not a valid URL: ${baseUrl}`);
  }

  const isProd = parsed.hostname === PROD_HOSTNAME;
  if (isProd && !allowProd) {
    throw new Error(
      `Refusing to start against production (${baseUrl}). Set IYZICO_ALLOW_PROD=1 to override.`,
    );
  }

  return { apiKey, secretKey, baseUrl, isProd };
}
