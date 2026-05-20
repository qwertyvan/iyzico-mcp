import { describe, expect, it } from 'vitest';
import { loadEnv } from '../src/env.js';

const base = {
  IYZICO_API_KEY: 'sandbox-key',
  IYZICO_SECRET_KEY: 'sandbox-secret',
};

describe('loadEnv', () => {
  it('defaults baseUrl to sandbox', () => {
    const env = loadEnv(base);
    expect(env.baseUrl).toBe('https://sandbox-api.iyzipay.com');
    expect(env.isProd).toBe(false);
  });

  it('throws if api key missing', () => {
    expect(() => loadEnv({ ...base, IYZICO_API_KEY: '' })).toThrow(/IYZICO_API_KEY/);
  });

  it('throws if secret key missing', () => {
    expect(() => loadEnv({ ...base, IYZICO_SECRET_KEY: '' })).toThrow(/IYZICO_SECRET_KEY/);
  });

  it('refuses prod URL without IYZICO_ALLOW_PROD=1', () => {
    expect(() => loadEnv({ ...base, IYZICO_BASE_URL: 'https://api.iyzipay.com' })).toThrow(
      /Refusing to start against production/,
    );
  });

  it('allows prod URL when IYZICO_ALLOW_PROD=1', () => {
    const env = loadEnv({
      ...base,
      IYZICO_BASE_URL: 'https://api.iyzipay.com',
      IYZICO_ALLOW_PROD: '1',
    });
    expect(env.isProd).toBe(true);
    expect(env.baseUrl).toBe('https://api.iyzipay.com');
  });

  it('rejects malformed URL', () => {
    expect(() => loadEnv({ ...base, IYZICO_BASE_URL: 'not a url' })).toThrow(/not a valid URL/);
  });
});
