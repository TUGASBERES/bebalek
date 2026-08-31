const paymentReadyBookingStatuses = new Set(["VERIFIED", "AWAITING_PAYMENT", "PAYMENT_EXPIRED"]);

export function canVerifyManualPayment(paymentStatus: string, bookingStatus: string) {
  return paymentStatus === "PENDING" && paymentReadyBookingStatuses.has(bookingStatus);
}
