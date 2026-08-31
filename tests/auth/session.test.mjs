import test from 'node:test';
import assert from 'node:assert/strict';
import { createUserToken, verifyUserToken, userCookie } from '../../src/lib/auth/session.ts';

test('user session token round-trips a minimal signed payload', () => {
  process.env.USER_SESSION_SECRET = '12345678901234567890123456789012';
  const token = createUserToken({ userId: 'usr_1', email: 'u@example.com' }, 1_000);
  const payload = verifyUserToken(token, 1_001);
  assert.deepEqual(payload, { userId: 'usr_1', email: 'u@example.com', exp: 1_000 + userCookie.maxAge });
});

test('user session rejects tampering, expiry, and missing secret', () => {
  process.env.USER_SESSION_SECRET = '12345678901234567890123456789012';
  const token = createUserToken({ userId: 'usr_1', email: 'u@example.com' }, 1_000);
  const [body, sig] = token.split('.');
  const tampered = `${body}.${sig.slice(0, -1)}${sig.endsWith('A') ? 'B' : 'A'}`;
  assert.equal(verifyUserToken(tampered, 1_001), null);
  assert.equal(verifyUserToken(token, 1_000 + userCookie.maxAge), null);
  assert.equal(verifyUserToken(token, 1_000 + userCookie.maxAge + 1), null);
  delete process.env.USER_SESSION_SECRET;
  assert.equal(verifyUserToken(token, 1_001), null);
});
