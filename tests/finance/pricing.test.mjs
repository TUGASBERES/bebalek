import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateRoomPrice, calculateBookingFinance, calculateBookingSnapshotFromRoom } from '../../src/lib/finance/pricing.ts';

test('calculateRoomPrice builds public selling rate from partner net plus two markups', () => {
  assert.deepEqual(calculateRoomPrice({ partnerNetRate: 350000, approvalMarkup: 50000, retailMarkup: 100000 }), {
    partnerNetRate: 350000,
    approvalMarkup: 50000,
    approvedBaseRate: 400000,
    retailMarkup: 100000,
    sellingRate: 500000,
    grossMarginPerNight: 150000,
  });
});

test('calculateBookingFinance snapshots partner payable, fee allocation and estimated net margin', () => {
  const result = calculateBookingFinance({
    nights: 2,
    partnerNetRate: 350000,
    sellingRate: 500000,
    platformFeeRate: 10,
    discountAmount: 50000,
    taxAmount: 0,
    paymentFeeAmount: 7000,
    otherCostAmount: 3000,
  });
  assert.equal(result.roomSubtotal, 1000000);
  assert.equal(result.customerTotal, 950000);
  assert.equal(result.partnerPayable, 700000);
  assert.equal(result.grossMargin, 250000);
  assert.equal(result.platformFeeAmount, 95000);
  assert.equal(result.estimatedNetMargin, 240000);
});

test('calculateBookingFinance rejects non-positive nights and selling below partner net', () => {
  assert.throws(() => calculateBookingFinance({ nights: 0, partnerNetRate: 350000, sellingRate: 500000 }), /nights/i);
  assert.throws(() => calculateBookingFinance({ nights: 1, partnerNetRate: 500000, sellingRate: 400000 }), /selling/i);
});


test('calculateBookingSnapshotFromRoom freezes partner and markup amounts from the approved room price', () => {
  const result = calculateBookingSnapshotFromRoom({ nights: 2, totalAmount: 1000000, partnerNetRate: 350000, approvalMarkup: 50000, retailMarkup: 100000, platformFeeRate: 10 });
  assert.equal(result.partnerNetAmount, 700000);
  assert.equal(result.approvalMarkupAmount, 100000);
  assert.equal(result.retailMarkupAmount, 200000);
  assert.equal(result.partnerPayable, 700000);
  assert.equal(result.grossMargin, 300000);
  assert.equal(result.platformFeeAmount, 100000);
  assert.equal(result.estimatedNetMargin, 300000);
});
