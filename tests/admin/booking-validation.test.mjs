import test from 'node:test';
import assert from 'node:assert/strict';
import { canAdminTransitionBooking, parseBookingAdminUpdate } from '../../src/lib/admin/booking-validation.ts';

test('admin booking transition permits verification and completion workflow', () => {
  assert.equal(canAdminTransitionBooking('PENDING_VERIFICATION','VERIFIED'), true);
  assert.equal(canAdminTransitionBooking('CONFIRMED','COMPLETED'), true);
  assert.equal(canAdminTransitionBooking('CONFIRMED','CANCELLED'), true);
  assert.equal(canAdminTransitionBooking('COMPLETED','CONFIRMED'), false);
});

test('parseBookingAdminUpdate rejects unsupported or backwards transitions', () => {
  assert.deepEqual(parseBookingAdminUpdate({ status: 'COMPLETED' }, 'CONFIRMED'), { ok: true, data: { status: 'COMPLETED' } });
  assert.equal(parseBookingAdminUpdate({ status: 'CONFIRMED' }, 'COMPLETED').ok, false);
  assert.equal(parseBookingAdminUpdate({ status: 'HACKED' }, 'CONFIRMED').ok, false);
});
