import { calculateRoomPrice } from "../finance/pricing.ts";

export type AdminRateStatus = "DRAFT" | "PENDING_REVIEW" | "APPROVED" | "REJECTED";
type ParseResult<T> = { ok: true; data: T } | { ok: false; error: string };

export type RoomAdminInput = {
  propertyId: string;
  name: string;
  slug: string;
  description: string | null;
  capacity: number;
  totalRooms: number;
  partnerNetRate: number;
  approvalMarkup: number;
  retailMarkup: number;
  basePrice: number;
  rateStatus: AdminRateStatus;
  isActive: boolean;
};

function text(value: unknown) { return typeof value === "string" ? value.trim() : ""; }
function bool(value: unknown) { return value === true || value === "true" || value === "on" || value === 1 || value === "1"; }
function amount(value: unknown) { return Number(String(value ?? "").replace(/[^0-9.-]/g, "")); }
function normalizeSlug(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
}

export function parseRoomAdminInput(input: Record<string, unknown>): ParseResult<RoomAdminInput> {
  const propertyId = text(input.propertyId);
  const name = text(input.name);
  const slug = normalizeSlug(text(input.slug) || name);
  const capacity = Number(input.capacity);
  const totalRooms = Number(input.totalRooms);
  const partnerNetRate = amount(input.partnerNetRate);
  const approvalMarkup = amount(input.approvalMarkup ?? 0);
  const retailMarkup = amount(input.retailMarkup ?? 0);
  const rateStatus = (text(input.rateStatus) || "DRAFT") as AdminRateStatus;
  const errors: string[] = [];

  if (!propertyId) errors.push("Properti wajib dipilih.");
  if (name.length < 3) errors.push("Nama kamar minimal 3 karakter.");
  if (!slug) errors.push("Slug kamar tidak valid.");
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 50) errors.push("Kapasitas kamar tidak valid.");
  if (!Number.isInteger(totalRooms) || totalRooms < 1 || totalRooms > 10000) errors.push("Jumlah kamar tidak valid.");
  if (![partnerNetRate, approvalMarkup, retailMarkup].every((value) => Number.isFinite(value) && value >= 0)) errors.push("Harga dan markup tidak boleh negatif.");
  if (!( ["DRAFT", "PENDING_REVIEW", "APPROVED", "REJECTED"] as const).includes(rateStatus)) errors.push("Status harga tidak valid.");
  if (rateStatus === "APPROVED" && partnerNetRate <= 0) errors.push("Partner net rate harus lebih dari nol sebelum harga disetujui.");
  if (errors.length) return { ok: false, error: errors.join(" ") };

  const price = calculateRoomPrice({ partnerNetRate, approvalMarkup, retailMarkup });
  return { ok: true, data: {
    propertyId, name, slug, description: text(input.description) || null, capacity, totalRooms,
    partnerNetRate: price.partnerNetRate, approvalMarkup: price.approvalMarkup, retailMarkup: price.retailMarkup,
    basePrice: price.sellingRate, rateStatus, isActive: input.isActive === undefined ? true : bool(input.isActive),
  } };
}
