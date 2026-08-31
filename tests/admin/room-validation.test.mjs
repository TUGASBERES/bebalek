import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRoomAdminInput } from '../../src/lib/admin/room-validation.ts';

test('parseRoomAdminInput derives public selling price from partner net and admin markups', () => {
  const result = parseRoomAdminInput({
    propertyId: 'prop_1', name: 'Deluxe Room', slug: '', description: 'Sea view',
    capacity: '2', totalRooms: '10', partnerNetRate: '350000', approvalMarkup: '50000', retailMarkup: '100000', rateStatus: 'APPROVED', isActive: 'true'
  });
  assert.equal(result.ok, true);
  assert.equal(result.data.slug, 'deluxe-room');
  assert.equal(result.data.basePrice, 500000);
  assert.equal(result.data.partnerNetRate, 350000);
  assert.equal(result.data.approvalMarkup, 50000);
  assert.equal(result.data.retailMarkup, 100000);
  assert.equal(result.data.rateStatus, 'APPROVED');
});

test('parseRoomAdminInput rejects negative prices and invalid room dimensions', () => {
  const result = parseRoomAdminInput({
    propertyId: 'prop_1', name: 'X', capacity: '0', totalRooms: '-1', partnerNetRate: '-1', approvalMarkup: '0', retailMarkup: '0', rateStatus: 'APPROVED'
  });
  assert.equal(result.ok, false);
  assert.match(result.error, /nama|kapasitas|jumlah kamar|harga/i);
});

test('parseRoomAdminInput rejects unsupported approval status', () => {
  const result = parseRoomAdminInput({ propertyId: 'prop_1', name: 'Deluxe', capacity: '2', totalRooms: '2', partnerNetRate: '350000', approvalMarkup: '0', retailMarkup: '0', rateStatus: 'LIVE' });
  assert.equal(result.ok, false);
  assert.match(result.error, /status/i);
});


test('approved room price requires a positive partner net rate', () => {
  const result = parseRoomAdminInput({ propertyId: 'prop_1', name: 'Deluxe', capacity: '2', totalRooms: '2', partnerNetRate: '0', approvalMarkup: '50000', retailMarkup: '100000', rateStatus: 'APPROVED' });
  assert.equal(result.ok, false);
  assert.match(result.error, /net rate/i);
});
