import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeSlug,
  parsePropertyInput,
  parseUserAdminUpdate,
  formatUserRegistrationStatus,
} from '../../src/lib/admin/validation.ts';

test('normalizeSlug converts names into stable URL slugs', () => {
  assert.equal(normalizeSlug('  Villa Senggigi Indah  '), 'villa-senggigi-indah');
  assert.equal(normalizeSlug('Kuta & Mandalika / Stay'), 'kuta-mandalika-stay');
});

test('parsePropertyInput accepts a complete property payload and defaults status to DRAFT', () => {
  const result = parsePropertyInput({
    regionId: 'reg_1',
    areaId: 'area_1',
    propertyTypeId: 'type_1',
    name: 'Villa Senggigi Indah',
    slug: '',
    shortDescription: 'Dekat pantai',
    description: 'Villa nyaman di Senggigi.',
    address: 'Jl. Raya Senggigi',
    postalCode: '83355',
    latitude: '-8.4932',
    longitude: '116.0475',
    googlePlaceId: '',
    checkinTime: '14:00',
    checkoutTime: '12:00',
    featuredImage: 'https://example.com/villa.jpg',
    driveFolderId: '',
    isBebalekPick: true,
  });

  assert.equal(result.ok, true);
  assert.equal(result.data.slug, 'villa-senggigi-indah');
  assert.equal(result.data.latitude, -8.4932);
  assert.equal(result.data.longitude, 116.0475);
  assert.equal(result.data.status, 'DRAFT');
  assert.equal(result.data.isBebalekPick, true);
});

test('parsePropertyInput rejects missing relations, invalid coordinates, and invalid times', () => {
  const result = parsePropertyInput({
    regionId: '', areaId: '', propertyTypeId: '', name: 'X', address: '',
    latitude: 'north', longitude: 'east', checkinTime: '25:00', checkoutTime: '12:00'
  });
  assert.equal(result.ok, false);
  assert.match(result.error, /wilayah|koordinat|alamat|check-in/i);
});

test('parseUserAdminUpdate accepts safe role/status and rejects SUPER_ADMIN escalation', () => {
  assert.deepEqual(parseUserAdminUpdate({ role: 'PARTNER', status: 'ACTIVE' }), {
    ok: true,
    data: { role: 'PARTNER', status: 'ACTIVE' },
  });
  assert.equal(parseUserAdminUpdate({ role: 'ADMIN' }).ok, false);
  assert.equal(parseUserAdminUpdate({ role: 'SUPER_ADMIN' }).ok, false);
  assert.equal(parseUserAdminUpdate({ status: 'UNKNOWN' }).ok, false);
});

test('formatUserRegistrationStatus surfaces verification state', () => {
  assert.equal(formatUserRegistrationStatus({ emailVerifiedAt: null, phoneVerifiedAt: null }), 'Belum diverifikasi');
  assert.equal(formatUserRegistrationStatus({ emailVerifiedAt: new Date(), phoneVerifiedAt: null }), 'Email terverifikasi');
  assert.equal(formatUserRegistrationStatus({ emailVerifiedAt: new Date(), phoneVerifiedAt: new Date() }), 'Terverifikasi');
});
