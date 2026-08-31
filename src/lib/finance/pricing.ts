export type RoomPriceInput = {
  partnerNetRate: number;
  approvalMarkup?: number;
  retailMarkup?: number;
};

export type BookingFinanceInput = {
  nights: number;
  partnerNetRate: number;
  sellingRate: number;
  platformFeeRate?: number;
  discountAmount?: number;
  taxAmount?: number;
  paymentFeeAmount?: number;
  otherCostAmount?: number;
};

function money(value: number, field: string) {
  if (!Number.isFinite(value) || value < 0) throw new Error(`${field} harus bernilai nol atau lebih.`);
  return Math.round(value);
}

export function calculateRoomPrice(input: RoomPriceInput) {
  const partnerNetRate = money(input.partnerNetRate, "Partner net rate");
  const approvalMarkup = money(input.approvalMarkup ?? 0, "Approval markup");
  const retailMarkup = money(input.retailMarkup ?? 0, "Retail markup");
  const approvedBaseRate = partnerNetRate + approvalMarkup;
  const sellingRate = approvedBaseRate + retailMarkup;
  return {
    partnerNetRate,
    approvalMarkup,
    approvedBaseRate,
    retailMarkup,
    sellingRate,
    grossMarginPerNight: sellingRate - partnerNetRate,
  };
}

export function calculateBookingFinance(input: BookingFinanceInput) {
  if (!Number.isInteger(input.nights) || input.nights <= 0) throw new Error("Nights harus bilangan bulat positif.");
  const partnerNetRate = money(input.partnerNetRate, "Partner net rate");
  const sellingRate = money(input.sellingRate, "Selling rate");
  if (sellingRate < partnerNetRate) throw new Error("Selling rate tidak boleh lebih rendah dari partner net rate.");

  const discountAmount = money(input.discountAmount ?? 0, "Discount");
  const taxAmount = money(input.taxAmount ?? 0, "Tax");
  const paymentFeeAmount = money(input.paymentFeeAmount ?? 0, "Payment fee");
  const otherCostAmount = money(input.otherCostAmount ?? 0, "Other cost");
  const platformFeeRate = input.platformFeeRate ?? 10;
  if (!Number.isFinite(platformFeeRate) || platformFeeRate < 0 || platformFeeRate > 100) throw new Error("Platform fee rate harus antara 0 dan 100.");

  const roomSubtotal = sellingRate * input.nights;
  if (discountAmount > roomSubtotal) throw new Error("Discount tidak boleh melebihi subtotal.");
  const customerTotal = roomSubtotal - discountAmount;
  const partnerPayable = partnerNetRate * input.nights;
  const grossMargin = customerTotal - partnerPayable;
  const platformFeeAmount = Math.round(customerTotal * platformFeeRate / 100);
  const estimatedNetMargin = grossMargin - taxAmount - paymentFeeAmount - otherCostAmount;

  return {
    nights: input.nights,
    partnerNetRate,
    sellingRate,
    roomSubtotal,
    discountAmount,
    customerTotal,
    partnerPayable,
    grossMargin,
    platformFeeRate,
    platformFeeAmount,
    taxAmount,
    paymentFeeAmount,
    otherCostAmount,
    estimatedNetMargin,
  };
}

export function calculateBookingSnapshotFromRoom(input: {
  nights: number;
  totalAmount: number;
  partnerNetRate: number;
  approvalMarkup?: number;
  retailMarkup?: number;
  platformFeeRate?: number;
  taxAmount?: number;
  paymentFeeAmount?: number;
  otherCostAmount?: number;
}) {
  if (!Number.isInteger(input.nights) || input.nights <= 0) throw new Error("Nights harus bilangan bulat positif.");
  const totalAmount = money(input.totalAmount, "Total amount");
  const partnerNetRate = money(input.partnerNetRate, "Partner net rate");
  const approvalMarkup = money(input.approvalMarkup ?? 0, "Approval markup");
  const retailMarkup = money(input.retailMarkup ?? 0, "Retail markup");
  const platformFeeRate = input.platformFeeRate ?? 10;
  if (!Number.isFinite(platformFeeRate) || platformFeeRate < 0 || platformFeeRate > 100) throw new Error("Platform fee rate harus antara 0 dan 100.");
  const taxAmount = money(input.taxAmount ?? 0, "Tax");
  const paymentFeeAmount = money(input.paymentFeeAmount ?? 0, "Payment fee");
  const otherCostAmount = money(input.otherCostAmount ?? 0, "Other cost");
  const partnerNetAmount = partnerNetRate * input.nights;
  const approvalMarkupAmount = approvalMarkup * input.nights;
  const retailMarkupAmount = retailMarkup * input.nights;
  const partnerPayable = partnerNetAmount;
  const grossMargin = totalAmount - partnerPayable;
  const platformFeeAmount = Math.round(totalAmount * platformFeeRate / 100);
  const estimatedNetMargin = grossMargin - taxAmount - paymentFeeAmount - otherCostAmount;
  return { partnerNetAmount, approvalMarkupAmount, retailMarkupAmount, partnerPayable, grossMargin, platformFeeRate, platformFeeAmount, taxAmount, paymentFeeAmount, otherCostAmount, estimatedNetMargin };
}
