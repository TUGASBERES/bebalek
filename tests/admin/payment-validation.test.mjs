import test from 'node:test';
import assert from 'node:assert/strict';
import { canVerifyManualPayment } from '../../src/lib/admin/payment-validation.ts';

test('manual payment verification is limited to pending payments on payment-ready bookings', () => {
  assert.equal(canVerifyManualPayment('PENDING', 'AWAITING_PAYMENT'), true);
  assert.equal(canVerifyManualPayment('PENDING', 'VERIFIED'), true);
  assert.equal(canVerifyManualPayment('PAID', 'AWAITING_PAYMENT'), false);
  assert.equal(canVerifyManualPayment('PENDING', 'CANCELLED'), false);
  assert.equal(canVerifyManualPayment('PENDING', 'COMPLETED'), false);
});
