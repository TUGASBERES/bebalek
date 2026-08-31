import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword } from '../../src/lib/auth/password.ts';

test('hashPassword creates a salted scrypt hash and verifyPassword accepts the original password', async () => {
  const hashA = await hashPassword('Lombok123');
  const hashB = await hashPassword('Lombok123');
  assert.match(hashA, /^scrypt\$[A-Za-z0-9_-]+\$[A-Za-z0-9_-]+$/);
  assert.notEqual(hashA, hashB);
  assert.equal(await verifyPassword('Lombok123', hashA), true);
});

test('verifyPassword rejects a wrong password and malformed stored hash', async () => {
  const hash = await hashPassword('Lombok123');
  assert.equal(await verifyPassword('Salah123', hash), false);
  assert.equal(await verifyPassword('Lombok123', 'not-a-hash'), false);
});
