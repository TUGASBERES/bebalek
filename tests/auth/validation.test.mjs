import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeEmail, normalizePhone, validateRegisterInput, validateLoginInput } from '../../src/lib/auth/validation.ts';

test('email and Indonesian phone values are normalized consistently', () => {
  assert.equal(normalizeEmail('  USER@Example.COM '), 'user@example.com');
  assert.equal(normalizePhone('0812-3456-7890'), '+6281234567890');
  assert.equal(normalizePhone('62 812 3456 7890'), '+6281234567890');
  assert.equal(normalizePhone('+1 (415) 555-2671'), '+14155552671');
});

test('registration accepts a valid customer payload', () => {
  const result = validateRegisterInput({
    name: '  Budi Lombok  ',
    email: ' BUDI@example.com ',
    phone: '0812 3456 7890',
    password: 'Aman1234',
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.data, {
    name: 'Budi Lombok', email: 'budi@example.com', phone: '+6281234567890', password: 'Aman1234'
  });
});

test('registration rejects invalid email, phone, and weak password', () => {
  assert.equal(validateRegisterInput({name:'B',email:'x',phone:'123',password:'abc'}).ok, false);
  assert.equal(validateRegisterInput({name:'Budi',email:'budi@example.com',phone:'081234567890',password:'abcdefgh'}).ok, false);
  assert.equal(validateRegisterInput({name:'Budi',email:'budi@example.com',phone:'081234567890',password:'12345678'}).ok, false);
});

test('login normalizes email and rejects empty credentials', () => {
  const good = validateLoginInput({ email: ' USER@Example.COM ', password: 'Aman1234' });
  assert.equal(good.ok, true);
  assert.deepEqual(good.data, { email: 'user@example.com', password: 'Aman1234' });
  assert.equal(validateLoginInput({ email: '', password: '' }).ok, false);
});
