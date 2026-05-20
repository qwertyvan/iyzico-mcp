import { describe, expect, it } from 'vitest';
import { createClient } from '../src/client.js';
import { loadEnv } from '../src/env.js';

const enabled = process.env.RUN_IYZICO_SANDBOX_TESTS === '1';

const describeIf = enabled ? describe : describe.skip;

describeIf('iyzico sandbox integration', () => {
  it('binNumberRetrieve returns a card brand for a known TR BIN', async () => {
    const env = loadEnv();
    if (env.isProd) {
      throw new Error('Refusing to run sandbox integration test against production base URL');
    }
    const client = createClient(env);

    const res = await client.binNumberRetrieve({
      binNumber: '554960',
      locale: 'tr',
      conversationId: 'integration-test',
    });

    expect(res.status).toBe('success');
    expect(res.binNumber).toBe('554960');
    expect(res.cardAssociation).toBeTypeOf('string');
  }, 15_000);
});
