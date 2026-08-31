import { createHash, timingSafeEqual } from "node:crypto";

export type MidtransPaymentStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "CANCELLED" | "REFUNDED" | "PARTIALLY_REFUNDED";

export function calculateMidtransSignature({ orderId, statusCode, grossAmount, serverKey }: { orderId: string; statusCode: string; grossAmount: string; serverKey: string }) {
  return createHash("sha512").update(`${orderId}${statusCode}${grossAmount}${serverKey}`, "utf8").digest("hex");
}

export function verifyMidtransSignature(input: { orderId: string; statusCode: string; grossAmount: string; serverKey: string; signatureKey: string }) {
  const expected = calculateMidtransSignature(input);
  const received = input.signatureKey.toLowerCase();
  if (expected.length !== received.length) return false;
  return timingSafeEqual(Buffer.from(expected, "utf8"), Buffer.from(received, "utf8"));
}

export function mapMidtransTransactionStatus(notification: { transaction_status?: string; status_code?: string; fraud_status?: string }): MidtransPaymentStatus {
  const status = String(notification.transaction_status ?? "").toLowerCase();
  const fraud = String(notification.fraud_status ?? "").toLowerCase();
  const successfulCode = !notification.status_code || notification.status_code === "200";
  if (status === "settlement" && successfulCode) return "PAID";
  if (status === "capture" && successfulCode && (!fraud || fraud === "accept")) return "PAID";
  if (status === "expire") return "EXPIRED";
  if (status === "cancel") return "CANCELLED";
  if (status === "deny" || status === "failure") return "FAILED";
  if (status === "refund") return "REFUNDED";
  if (status === "partial_refund") return "PARTIALLY_REFUNDED";
  return "PENDING";
}

export function mergePaymentStatus(current: MidtransPaymentStatus | string, incoming: MidtransPaymentStatus): MidtransPaymentStatus {
  if (current === "REFUNDED") return "REFUNDED";
  if (incoming === "REFUNDED") return "REFUNDED";
  if (current === "PARTIALLY_REFUNDED" && incoming !== "REFUNDED") return "PARTIALLY_REFUNDED";
  if (incoming === "PARTIALLY_REFUNDED") return "PARTIALLY_REFUNDED";
  if (current === "PAID" && incoming !== "REFUNDED" && incoming !== "PARTIALLY_REFUNDED") return "PAID";
  return incoming;
}


export function canAutoConfirmBooking(currentStatus: string) {
  return !["CANCELLED", "REJECTED", "COMPLETED"].includes(currentStatus);
}

export function getSnapSessionFromMetadata(metadata: unknown): { token?: string; redirectUrl: string } | null {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return null;
  const value = metadata as Record<string, unknown>;
  const redirectUrl = typeof value.redirect_url === "string" ? value.redirect_url : "";
  const token = typeof value.token === "string" ? value.token : undefined;
  try {
    const url = new URL(redirectUrl);
    if (url.protocol !== "https:" || !(url.hostname === "midtrans.com" || url.hostname.endsWith(".midtrans.com"))) return null;
  } catch { return null; }
  return { token, redirectUrl };
}

export function midtransSnapEndpoint(isProduction: boolean) {
  return isProduction ? "https://app.midtrans.com/snap/v1/transactions" : "https://app.sandbox.midtrans.com/snap/v1/transactions";
}

export function midtransAuthorizationHeader(serverKey: string) {
  return `Basic ${Buffer.from(`${serverKey}:`, "utf8").toString("base64")}`;
}

const bebalekEnabledPayments = ["other_qris", "bca_va", "bni_va", "bri_va", "echannel", "permata_va", "cimb_va", "bsi_va"] as const;

export function buildMidtransSnapPayload(input: { orderId: string; grossAmount: number; customerName: string; customerEmail: string; customerPhone?: string | null; itemName: string }) {
  if (!/^[A-Za-z0-9_.~-]+$/.test(input.orderId) || input.orderId.length > 50) throw new Error("Midtrans order ID tidak valid.");
  if (!Number.isInteger(input.grossAmount) || input.grossAmount <= 0) throw new Error("Gross amount Midtrans harus bilangan bulat positif.");
  const itemName = input.itemName.trim().slice(0, 50) || "Bebalek Booking";
  return {
    transaction_details: { order_id: input.orderId, gross_amount: input.grossAmount },
    item_details: [{ id: input.orderId.slice(0, 50), price: input.grossAmount, quantity: 1, name: itemName, brand: "Bebalek", category: "Accommodation", merchant_name: "Bebalek" }],
    customer_details: { first_name: input.customerName.trim().slice(0, 50) || "Bebalek Guest", email: input.customerEmail.trim(), phone: input.customerPhone?.trim() || undefined },
    enabled_payments: [...bebalekEnabledPayments],
  };
}
