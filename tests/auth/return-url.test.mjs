import test from 'node:test';
import assert from 'node:assert/strict';
import { safeReturnUrl } from '../../src/lib/auth/return-url.ts';

test('safeReturnUrl allows a local path in the same locale', () => {
  assert.equal(safeReturnUrl('/id/account/bookings?tab=active', 'id'), '/id/account/bookings?tab=active');
});

test('safeReturnUrl rejects external, protocol-relative, cross-locale, and backslash paths', () => {
  const fallback = '/id/account/profile';
  for (const value of ['https://evil.example/id/account', '//evil.example', '/en/account/profile', '/id\\evil']) {
    assert.equal(safeReturnUrl(value, 'id', fallback), fallback);
  }
});
