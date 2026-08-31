import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateMidtransSignature, mapMidtransTransactionStatus, midtransSnapEndpoint, midtransAuthorizationHeader, buildMidtransSnapPayload, mergePaymentStatus, canAutoConfirmBooking, getSnapSessionFromMetadata } from '../../src/lib/payments/midtrans.ts';

test('calculateMidtransSignature uses Midtrans SHA512 field order', () => {
  const signature = calculateMidtransSignature({ orderId: 'BBL-001', statusCode: '200', grossAmount: '500000.00', serverKey: 'server-key' });
  assert.equal(signature, 'a12711862399b795960a2299400be6de41ada1c65ec068d8ee2bb755dd2f78540230627d01dd4f7825910c14dea92697d4b18b63e228b23e2923141113f7e816');
});

test('mapMidtransTransactionStatus maps settlement/capture success and terminal states', () => {
  assert.equal(mapMidtransTransactionStatus({ transaction_status: 'settlement', status_code: '200' }), 'PAID');
  assert.equal(mapMidtransTransactionStatus({ transaction_status: 'capture', status_code: '200', fraud_status: 'accept' }), 'PAID');
  assert.equal(mapMidtransTransactionStatus({ transaction_status: 'expire' }), 'EXPIRED');
  assert.equal(mapMidtransTransactionStatus({ transaction_status: 'cancel' }), 'CANCELLED');
  assert.equal(mapMidtransTransactionStatus({ transaction_status: 'deny' }), 'FAILED');
  assert.equal(mapMidtransTransactionStatus({ transaction_status: 'pending' }), 'PENDING');
});

test('capture with challenged fraud state is not marked paid', () => {
  assert.equal(mapMidtransTransactionStatus({ transaction_status: 'capture', status_code: '200', fraud_status: 'challenge' }), 'PENDING');
});

test('midtransSnapEndpoint is sandbox-first', () => {
  assert.equal(midtransSnapEndpoint(false), 'https://app.sandbox.midtrans.com/snap/v1/transactions');
  assert.equal(midtransSnapEndpoint(true), 'https://app.midtrans.com/snap/v1/transactions');
});


test('midtransAuthorizationHeader uses server key as Basic Auth username with blank password', () => {
  assert.equal(midtransAuthorizationHeader('SB-Mid-server-abc'), `Basic ${Buffer.from('SB-Mid-server-abc:').toString('base64')}`);
});

test('buildMidtransSnapPayload limits checkout to QRIS and supported virtual accounts', () => {
  const payload = buildMidtransSnapPayload({
    orderId: 'BBL-001-PAY-1', grossAmount: 500000, customerName: 'Budi Lombok', customerEmail: 'budi@example.com', customerPhone: '08123456789', itemName: 'Deluxe Room - 1 malam'
  });
  assert.deepEqual(payload.transaction_details, { order_id: 'BBL-001-PAY-1', gross_amount: 500000 });
  assert.equal(payload.item_details[0].price, 500000);
  assert.deepEqual(payload.enabled_payments, ['other_qris','bca_va','bni_va','bri_va','echannel','permata_va','cimb_va','bsi_va']);
  assert.equal(payload.customer_details.first_name, 'Budi Lombok');
});


test('mergePaymentStatus never downgrades a paid payment back to pending', () => {
  assert.equal(mergePaymentStatus('PAID','PENDING'), 'PAID');
  assert.equal(mergePaymentStatus('PENDING','PAID'), 'PAID');
  assert.equal(mergePaymentStatus('PAID','REFUNDED'), 'REFUNDED');
});

test('refund statuses are preserved from Midtrans', () => {
  assert.equal(mapMidtransTransactionStatus({ transaction_status: 'refund', status_code: '200' }), 'REFUNDED');
  assert.equal(mapMidtransTransactionStatus({ transaction_status: 'partial_refund', status_code: '200' }), 'PARTIALLY_REFUNDED');
});

test('mergePaymentStatus keeps paid/refunded terminal states against stale notifications', () => {
  assert.equal(mergePaymentStatus('PAID', 'EXPIRED'), 'PAID');
  assert.equal(mergePaymentStatus('PAID', 'FAILED'), 'PAID');
  assert.equal(mergePaymentStatus('PAID', 'CANCELLED'), 'PAID');
  assert.equal(mergePaymentStatus('REFUNDED', 'PAID'), 'REFUNDED');
  assert.equal(mergePaymentStatus('PARTIALLY_REFUNDED', 'PENDING'), 'PARTIALLY_REFUNDED');
  assert.equal(mergePaymentStatus('PARTIALLY_REFUNDED', 'REFUNDED'), 'REFUNDED');
});


test('canAutoConfirmBooking blocks late payment from reopening terminal bookings', () => {
  assert.equal(canAutoConfirmBooking('AWAITING_PAYMENT'), true);
  assert.equal(canAutoConfirmBooking('VERIFIED'), true);
  assert.equal(canAutoConfirmBooking('CANCELLED'), false);
  assert.equal(canAutoConfirmBooking('REJECTED'), false);
  assert.equal(canAutoConfirmBooking('COMPLETED'), false);
});


test('getSnapSessionFromMetadata safely restores an active Snap redirect', () => {
  assert.deepEqual(getSnapSessionFromMetadata({ token: 'tok', redirect_url: 'https://app.sandbox.midtrans.com/snap/v4/redirection/x' }), { token: 'tok', redirectUrl: 'https://app.sandbox.midtrans.com/snap/v4/redirection/x' });
  assert.equal(getSnapSessionFromMetadata(null), null);
  assert.equal(getSnapSessionFromMetadata({ redirect_url: 'javascript:alert(1)' }), null);
});
