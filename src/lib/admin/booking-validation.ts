export type BookingStatusValue = "DRAFT" | "PENDING_VERIFICATION" | "VERIFIED" | "AWAITING_PAYMENT" | "PAYMENT_EXPIRED" | "PAID" | "CONFIRMED" | "CANCELLED" | "REJECTED" | "COMPLETED";
type ParseResult<T> = { ok: true; data: T } | { ok: false; error: string };

const transitions: Record<BookingStatusValue, BookingStatusValue[]> = {
  DRAFT: ["PENDING_VERIFICATION", "CANCELLED"],
  PENDING_VERIFICATION: ["VERIFIED", "REJECTED", "CANCELLED"],
  VERIFIED: ["AWAITING_PAYMENT", "CANCELLED"],
  AWAITING_PAYMENT: ["CANCELLED"],
  PAYMENT_EXPIRED: ["AWAITING_PAYMENT", "CANCELLED"],
  PAID: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED"],
  CANCELLED: [],
  REJECTED: [],
  COMPLETED: [],
};

export function canAdminTransitionBooking(current: string, next: string) {
  if (!(current in transitions)) return false;
  return transitions[current as BookingStatusValue].includes(next as BookingStatusValue);
}

export function parseBookingAdminUpdate(input: Record<string, unknown>, current: string): ParseResult<{ status: BookingStatusValue }> {
  const status = typeof input.status === "string" ? input.status.trim().toUpperCase() : "";
  if (!(status in transitions) || !canAdminTransitionBooking(current, status)) return { ok: false, error: "Perubahan status booking tidak diizinkan." };
  return { ok: true, data: { status: status as BookingStatusValue } };
}

export function allowedAdminBookingStatuses(current: string) {
  return current in transitions ? [...transitions[current as BookingStatusValue]] : [];
}
