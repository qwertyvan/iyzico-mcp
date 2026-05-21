import { describe, expect, it } from 'vitest';
import { lookupErrorHint } from '../src/errorCodes.js';

describe('lookupErrorHint', () => {
  it('returns the insufficient-funds hint for code 10051', () => {
    const hint = lookupErrorHint('10051');
    expect(hint).toBeDefined();
    expect(hint?.meaning).toBe('Insufficient funds');
    expect(hint?.remediation).toBe('Card was declined for low balance; try another card');
  });

  it('returns undefined for an unknown code', () => {
    expect(lookupErrorHint('99999')).toBeUndefined();
  });

  it('returns undefined when no code is provided', () => {
    expect(lookupErrorHint(undefined)).toBeUndefined();
  });
});
