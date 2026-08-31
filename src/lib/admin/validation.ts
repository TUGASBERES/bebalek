export type AdminUserRole = "CUSTOMER" | "PARTNER";
export type AdminUserStatus = "ACTIVE" | "SUSPENDED" | "DISABLED";
export type AdminPropertyStatus = "DRAFT" | "ACTIVE" | "INACTIVE";

type ParseResult<T> = { ok: true; data: T } | { ok: false; error: string };

export type PropertyAdminInput = {
  regionId: string;
  areaId: string;
  propertyTypeId: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  address: string;
  postalCode: string | null;
  latitude: number;
  longitude: number;
  googlePlaceId: string | null;
  checkinTime: string;
  checkoutTime: string;
  featuredImage: string | null;
  driveFolderId: string | null;
  isBebalekPick: boolean;
  status: AdminPropertyStatus;
};

function stringValue(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function nullableString(value: unknown) {
  const result = stringValue(value);
  return result || null;
}

function booleanValue(value: unknown) {
  return value === true || value === "true" || value === "on" || value === 1 || value === "1";
}

export function normalizeSlug(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function isTime(value: string) {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function isImageReference(value: string | null) {
  if (!value) return true;
  if (value.startsWith("/")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function parsePropertyInput(input: Record<string, unknown>): ParseResult<PropertyAdminInput> {
  const regionId = stringValue(input.regionId);
  const areaId = stringValue(input.areaId);
  const propertyTypeId = stringValue(input.propertyTypeId);
  const name = stringValue(input.name);
  const address = stringValue(input.address);
  const latitude = Number(input.latitude);
  const longitude = Number(input.longitude);
  const checkinTime = stringValue(input.checkinTime) || "14:00";
  const checkoutTime = stringValue(input.checkoutTime) || "12:00";
  const rawStatus = stringValue(input.status) || "DRAFT";
  const slug = normalizeSlug(stringValue(input.slug) || name);
  const featuredImage = nullableString(input.featuredImage);

  const errors: string[] = [];
  if (!regionId || !areaId || !propertyTypeId) errors.push("Wilayah, area, dan tipe properti wajib dipilih.");
  if (name.length < 3) errors.push("Nama properti minimal 3 karakter.");
  if (!slug) errors.push("Slug properti tidak valid.");
  if (!address) errors.push("Alamat properti wajib diisi.");
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    errors.push("Koordinat latitude/longitude tidak valid.");
  }
  if (!isTime(checkinTime)) errors.push("Waktu check-in tidak valid.");
  if (!isTime(checkoutTime)) errors.push("Waktu check-out tidak valid.");
  if (!(["DRAFT", "ACTIVE", "INACTIVE"] as const).includes(rawStatus as AdminPropertyStatus)) errors.push("Status properti tidak valid.");
  if (!isImageReference(featuredImage)) errors.push("URL gambar utama tidak valid.");

  if (errors.length) return { ok: false, error: errors.join(" ") };

  return {
    ok: true,
    data: {
      regionId,
      areaId,
      propertyTypeId,
      name,
      slug,
      shortDescription: nullableString(input.shortDescription),
      description: nullableString(input.description),
      address,
      postalCode: nullableString(input.postalCode),
      latitude,
      longitude,
      googlePlaceId: nullableString(input.googlePlaceId),
      checkinTime,
      checkoutTime,
      featuredImage,
      driveFolderId: nullableString(input.driveFolderId),
      isBebalekPick: booleanValue(input.isBebalekPick),
      status: rawStatus as AdminPropertyStatus,
    },
  };
}

export function parseUserAdminUpdate(input: Record<string, unknown>): ParseResult<{ role?: AdminUserRole; status?: AdminUserStatus }> {
  const result: { role?: AdminUserRole; status?: AdminUserStatus } = {};
  if (input.role !== undefined) {
    const role = stringValue(input.role);
    if (!(["CUSTOMER", "PARTNER"] as const).includes(role as AdminUserRole)) {
      return { ok: false, error: "Role pengguna tidak valid." };
    }
    result.role = role as AdminUserRole;
  }
  if (input.status !== undefined) {
    const status = stringValue(input.status);
    if (!(["ACTIVE", "SUSPENDED", "DISABLED"] as const).includes(status as AdminUserStatus)) {
      return { ok: false, error: "Status pengguna tidak valid." };
    }
    result.status = status as AdminUserStatus;
  }
  if (!result.role && !result.status) return { ok: false, error: "Tidak ada perubahan yang dikirim." };
  return { ok: true, data: result };
}

export function formatUserRegistrationStatus(user: { emailVerifiedAt: Date | string | null; phoneVerifiedAt: Date | string | null }) {
  if (user.emailVerifiedAt && user.phoneVerifiedAt) return "Terverifikasi";
  if (user.emailVerifiedAt) return "Email terverifikasi";
  if (user.phoneVerifiedAt) return "Telepon terverifikasi";
  return "Belum diverifikasi";
}
