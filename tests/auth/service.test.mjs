import test from 'node:test';
import assert from 'node:assert/strict';
import { registerCustomer, loginCustomer, isUniqueConstraintError } from '../../src/lib/auth/service.ts';
import { hashPassword } from '../../src/lib/auth/password.ts';

function makeRepo(seed = []) {
  const users = [...seed];
  return {
    users,
    async findByEmail(email) { return users.find((u) => u.email === email) ?? null; },
    async findByPhone(phone) { return users.find((u) => u.phone === phone) ?? null; },
    async createCustomer(data) {
      const user = { id: `u_${users.length + 1}`, role: 'CUSTOMER', status: 'ACTIVE', ...data };
      users.push(user);
      return user;
    },
  };
}

test('registerCustomer creates a normalized CUSTOMER with a non-plaintext password hash', async () => {
  const repo = makeRepo();
  const result = await registerCustomer({name:' Budi ', email:'BUDI@example.com', phone:'081234567890', password:'Aman1234'}, repo);
  assert.equal(result.ok, true);
  assert.equal(repo.users.length, 1);
  assert.equal(repo.users[0].email, 'budi@example.com');
  assert.equal(repo.users[0].phone, '+6281234567890');
  assert.equal(repo.users[0].role, 'CUSTOMER');
  assert.notEqual(repo.users[0].passwordHash, 'Aman1234');
});

test('registerCustomer reports duplicate email and phone without creating another user', async () => {
  const passwordHash = await hashPassword('Old12345');
  const repo = makeRepo([{id:'u_1',name:'Old',email:'old@example.com',phone:'+6281234567890',passwordHash,role:'CUSTOMER',status:'ACTIVE'}]);
  assert.deepEqual(await registerCustomer({name:'New',email:'OLD@example.com',phone:'081299999999',password:'New12345'}, repo), {ok:false,status:409,error:'Email sudah terdaftar.'});
  assert.deepEqual(await registerCustomer({name:'New',email:'new@example.com',phone:'081234567890',password:'New12345'}, repo), {ok:false,status:409,error:'Nomor HP sudah terdaftar.'});
  assert.equal(repo.users.length, 1);
});

test('loginCustomer accepts only active users with the correct password and otherwise stays generic', async () => {
  const hash = await hashPassword('Aman1234');
  const active = makeRepo([{id:'u_1',name:'Budi',email:'budi@example.com',phone:'+6281234567890',passwordHash:hash,role:'CUSTOMER',status:'ACTIVE'}]);
  const success = await loginCustomer({email:' BUDI@example.com ', password:'Aman1234'}, active);
  assert.deepEqual(success, {ok:true,user:{id:'u_1',email:'budi@example.com'}});
  assert.deepEqual(await loginCustomer({email:'budi@example.com',password:'Salah123'}, active), {ok:false,status:401,error:'Email atau password tidak sesuai.'});
  const suspended = makeRepo([{id:'u_2',name:'Suspended',email:'s@example.com',phone:'+628123456780',passwordHash:hash,role:'CUSTOMER',status:'SUSPENDED'}]);
  assert.deepEqual(await loginCustomer({email:'s@example.com',password:'Aman1234'}, suspended), {ok:false,status:401,error:'Email atau password tidak sesuai.'});
  const admin = makeRepo([{id:'u_3',name:'Admin',email:'admin@example.com',phone:'+628123456781',passwordHash:hash,role:'ADMIN',status:'ACTIVE'}]);
  assert.deepEqual(await loginCustomer({email:'admin@example.com',password:'Aman1234'}, admin), {ok:false,status:401,error:'Email atau password tidak sesuai.'});
});

test('isUniqueConstraintError recognizes Prisma P2002-shaped errors without importing Prisma', () => {
  assert.equal(isUniqueConstraintError({ code: 'P2002' }), true);
  assert.equal(isUniqueConstraintError({ code: 'P2021' }), false);
  assert.equal(isUniqueConstraintError(new Error('x')), false);
});
