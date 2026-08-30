import { prisma } from "@/lib/prisma";
import { readSheetTable, type SheetRow } from "./sheets";

const PERSISTED_SHEETS = [
  "REGIONS",
  "AREAS",
  "STAYS",
  "ROOM_TYPES",
  "AMENITIES",
  "PROPERTY_AMENITIES",
  "DESTINATION_CATEGORIES",
  "DESTINATIONS",
  "RIDE_ROUTES",
  "SEO",
] as const;

const VALIDATED_SHEETS = [
  "TRIP_ROUTES",
  "CONTENT",
  "TRENDING",
  "FAQ",
  "FOOTER",
  "LANGUAGES",
] as const;

type SheetSummary = { read: number; inserted: number; updated: number; failed: number; staged?: number };
type SyncError = { sheet: string; row?: string; message: string };

function str(value: unknown) { return String(value ?? "").trim(); }
function num(value: unknown, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}
function bool(value: unknown, fallback = false) {
  if (typeof value === "boolean") return value;
  const normalized = str(value).toLowerCase();
  if (["true", "1", "yes", "y", "aktif", "active"].includes(normalized)) return true;
  if (["false", "0", "no", "n", "nonaktif", "inactive"].includes(normalized)) return false;
  return fallback;
}
function slugify(value: unknown) {
  return str(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
function imageProxy(fileId: unknown) {
  const id = str(fileId);
  return id ? `/api/media/google/${encodeURIComponent(id)}` : undefined;
}
function requireFields(row: SheetRow, fields: string[]) {
  const missing = fields.filter((field) => !str(row[field]));
  if (missing.length) throw new Error(`Kolom wajib kosong: ${missing.join(", ")}`);
}
function rowKey(row: SheetRow) {
  return str(row.id || row.reference_id || row.content_key || row.item_key || row.locale) || "baris tanpa ID";
}

export type SyncResult = {
  ok: boolean;
  status: "SUCCESS" | "PARTIAL" | "FAILED";
  summary: Record<string, SheetSummary>;
  errors: SyncError[];
  inserted: number;
  updated: number;
  failed: number;
  durationMs: number;
};

export async function syncGoogleCms(): Promise<SyncResult> {
  const started = Date.now();
  const log = await prisma.syncLog.create({ data: { source: "GOOGLE_CMS", status: "RUNNING" } });
  const summary: Record<string, SheetSummary> = {};
  const errors: SyncError[] = [];
  let inserted = 0;
  let updated = 0;
  let failed = 0;

  const regionMap = new Map<string, { id: string; slug: string }>();
  const areaMap = new Map<string, { id: string; slug: string }>();
  const stayMap = new Map<string, { id: string; slug: string }>();
  const amenityMap = new Map<string, { id: string }>();
  const categoryMap = new Map<string, { id: string }>();

  const rowsBySheet = new Map<string, SheetRow[]>();
  for (const sheet of [...PERSISTED_SHEETS, ...VALIDATED_SHEETS]) {
    try {
      const rows = await readSheetTable(sheet);
      rowsBySheet.set(sheet, rows);
      summary[sheet] = { read: rows.length, inserted: 0, updated: 0, failed: 0 };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Tidak dapat membaca sheet";
      errors.push({ sheet, message });
      summary[sheet] = { read: 0, inserted: 0, updated: 0, failed: 1 };
      failed += 1;
    }
  }

  async function eachRow(
    sheet: string,
    handler: (row: SheetRow) => Promise<"inserted" | "updated" | "skipped">,
  ) {
    for (const row of rowsBySheet.get(sheet) ?? []) {
      try {
        const state = await handler(row);
        if (state === "inserted") { summary[sheet].inserted += 1; inserted += 1; }
        if (state === "updated") { summary[sheet].updated += 1; updated += 1; }
      } catch (error) {
        const message = error instanceof Error ? error.message : "Kesalahan sinkronisasi";
        summary[sheet].failed += 1;
        failed += 1;
        errors.push({ sheet, row: rowKey(row), message });
      }
    }
  }

  try {
    await eachRow("REGIONS", async (row) => {
      requireFields(row, ["id", "name_id", "slug"]);
      const externalId = str(row.id);
      const slug = slugify(row.slug);
      const existing = await prisma.region.findUnique({ where: { slug } });
      const data = {
        name: str(row.name_id),
        slug,
        shortName: str(row.short_name) || null,
        description: str(row.description_id) || null,
        heroImage: imageProxy(row.hero_drive_file_id) ?? existing?.heroImage ?? null,
        sortOrder: Math.trunc(num(row.sort_order)),
        isActive: bool(row.active, true),
      };
      const record = existing
        ? await prisma.region.update({ where: { id: existing.id }, data })
        : await prisma.region.create({ data });
      regionMap.set(externalId, { id: record.id, slug: record.slug });
      return existing ? "updated" : "inserted";
    });

    await eachRow("AREAS", async (row) => {
      requireFields(row, ["id", "region_id", "name_id", "slug"]);
      const region = regionMap.get(str(row.region_id));
      if (!region) throw new Error(`region_id ${str(row.region_id)} tidak ditemukan / gagal disinkronkan.`);
      const externalId = str(row.id);
      const slug = slugify(row.slug);
      const existing = await prisma.area.findUnique({ where: { regionId_slug: { regionId: region.id, slug } } });
      const data = {
        regionId: region.id,
        name: str(row.name_id),
        slug,
        latitude: str(row.latitude) ? num(row.latitude) : null,
        longitude: str(row.longitude) ? num(row.longitude) : null,
        shortDescription: str(row.short_description_id) || null,
        isPopular: bool(row.popular),
        isActive: bool(row.active, true),
      };
      const record = existing
        ? await prisma.area.update({ where: { id: existing.id }, data })
        : await prisma.area.create({ data });
      areaMap.set(externalId, { id: record.id, slug: record.slug });
      return existing ? "updated" : "inserted";
    });

    await eachRow("STAYS", async (row) => {
      requireFields(row, ["id", "name", "slug", "region_id", "area_id", "property_type", "address", "latitude", "longitude"]);
      const region = regionMap.get(str(row.region_id));
      const area = areaMap.get(str(row.area_id));
      if (!region) throw new Error(`region_id ${str(row.region_id)} tidak ditemukan.`);
      if (!area) throw new Error(`area_id ${str(row.area_id)} tidak ditemukan.`);

      const typeName = str(row.property_type);
      const typeSlug = slugify(typeName);
      const propertyType = await prisma.propertyType.upsert({
        where: { slug: typeSlug },
        create: { name: typeName, slug: typeSlug },
        update: { name: typeName },
      });

      const slug = slugify(row.slug);
      const existing = await prisma.property.findUnique({ where: { slug } });
      const data = {
        regionId: region.id,
        areaId: area.id,
        propertyTypeId: propertyType.id,
        name: str(row.name),
        slug,
        address: str(row.address),
        latitude: num(row.latitude),
        longitude: num(row.longitude),
        rating: num(row.rating),
        reviewCount: Math.trunc(num(row.review_count)),
        driveFolderId: str(row.drive_folder_id) || null,
        featuredImage: imageProxy(row.featured_drive_file_id) ?? existing?.featuredImage ?? null,
        isBebalekPick: bool(row.bebalek_pick),
        status: bool(row.active, true) ? "ACTIVE" as const : "INACTIVE" as const,
      };
      const record = existing
        ? await prisma.property.update({ where: { id: existing.id }, data })
        : await prisma.property.create({ data });
      stayMap.set(str(row.id), { id: record.id, slug: record.slug });
      return existing ? "updated" : "inserted";
    });

    await eachRow("ROOM_TYPES", async (row) => {
      requireFields(row, ["id", "stay_id", "name", "base_price_idr"]);
      const stay = stayMap.get(str(row.stay_id));
      if (!stay) throw new Error(`stay_id ${str(row.stay_id)} tidak ditemukan.`);
      const slug = slugify(row.name);
      const existing = await prisma.roomType.findUnique({ where: { propertyId_slug: { propertyId: stay.id, slug } } });
      const data = {
        propertyId: stay.id,
        name: str(row.name),
        slug,
        capacity: Math.max(1, Math.trunc(num(row.capacity_adults, 2) + num(row.capacity_children, 0))),
        basePrice: num(row.base_price_idr),
        isActive: bool(row.active, true),
      };
      if (existing) {
        await prisma.roomType.update({ where: { id: existing.id }, data });
        return "updated";
      }
      await prisma.roomType.create({ data });
      return "inserted";
    });

    await eachRow("AMENITIES", async (row) => {
      requireFields(row, ["id", "name_id"]);
      const externalId = str(row.id);
      const slug = slugify(row.name_en || row.name_id);
      const existing = await prisma.amenity.findUnique({ where: { slug } });
      const data = { name: str(row.name_id), slug, icon: str(row.icon_key) || null };
      const record = existing
        ? await prisma.amenity.update({ where: { id: existing.id }, data })
        : await prisma.amenity.create({ data });
      amenityMap.set(externalId, { id: record.id });
      return existing ? "updated" : "inserted";
    });

    await eachRow("PROPERTY_AMENITIES", async (row) => {
      requireFields(row, ["stay_id", "amenity_id"]);
      const stay = stayMap.get(str(row.stay_id));
      const amenity = amenityMap.get(str(row.amenity_id));
      if (!stay) throw new Error(`stay_id ${str(row.stay_id)} tidak ditemukan.`);
      if (!amenity) throw new Error(`amenity_id ${str(row.amenity_id)} tidak ditemukan.`);
      const existing = await prisma.propertyAmenity.findUnique({
        where: { propertyId_amenityId: { propertyId: stay.id, amenityId: amenity.id } },
      });
      if (existing) return "updated";
      await prisma.propertyAmenity.create({ data: { propertyId: stay.id, amenityId: amenity.id } });
      return "inserted";
    });

    await eachRow("DESTINATION_CATEGORIES", async (row) => {
      requireFields(row, ["id", "name_id", "slug"]);
      const externalId = str(row.id);
      const slug = slugify(row.slug);
      const existing = await prisma.destinationCategory.findUnique({ where: { slug } });
      const data = { name: str(row.name_id), slug, icon: str(row.icon_key) || null };
      const record = existing
        ? await prisma.destinationCategory.update({ where: { id: existing.id }, data })
        : await prisma.destinationCategory.create({ data });
      categoryMap.set(externalId, { id: record.id });
      return existing ? "updated" : "inserted";
    });

    await eachRow("DESTINATIONS", async (row) => {
      requireFields(row, ["id", "name", "slug", "region_id", "area_id", "category_id", "address", "latitude", "longitude"]);
      const region = regionMap.get(str(row.region_id));
      const area = areaMap.get(str(row.area_id));
      const category = categoryMap.get(str(row.category_id));
      if (!region) throw new Error(`region_id ${str(row.region_id)} tidak ditemukan.`);
      if (!area) throw new Error(`area_id ${str(row.area_id)} tidak ditemukan.`);
      if (!category) throw new Error(`category_id ${str(row.category_id)} tidak ditemukan.`);

      const slug = slugify(row.slug);
      const existing = await prisma.destination.findUnique({ where: { slug } });
      const data = {
        regionId: region.id,
        areaId: area.id,
        categoryId: category.id,
        name: str(row.name),
        slug,
        address: str(row.address),
        latitude: num(row.latitude),
        longitude: num(row.longitude),
        driveFolderId: str(row.drive_folder_id) || null,
        featuredImage: imageProxy(row.featured_drive_file_id) ?? existing?.featuredImage ?? null,
        recommendedDurationMin: str(row.recommended_duration_min) ? Math.trunc(num(row.recommended_duration_min)) : null,
        recommendedDurationMax: str(row.recommended_duration_max) ? Math.trunc(num(row.recommended_duration_max)) : null,
        bestVisitStart: str(row.best_visit_start) || null,
        bestVisitEnd: str(row.best_visit_end) || null,
        isTrending: bool(row.trending),
        isFeatured: bool(row.featured),
        isHiddenGem: bool(row.hidden_gem),
        status: bool(row.active, true) ? "ACTIVE" as const : "INACTIVE" as const,
      };
      if (existing) {
        await prisma.destination.update({ where: { id: existing.id }, data });
        return "updated";
      }
      await prisma.destination.create({ data });
      return "inserted";
    });

    await eachRow("RIDE_ROUTES", async (row) => {
      requireFields(row, ["origin_label", "origin_latitude", "origin_longitude", "destination_label", "destination_latitude", "destination_longitude"]);
      const originLabel = str(row.origin_label);
      const destinationLabel = str(row.destination_label);
      const existing = await prisma.rideRoute.findFirst({ where: { originLabel, destinationLabel } });
      const data = {
        originType: "ADDRESS",
        originLabel,
        originLat: num(row.origin_latitude),
        originLong: num(row.origin_longitude),
        destinationType: "ADDRESS",
        destinationLabel,
        destinationLat: num(row.destination_latitude),
        destinationLong: num(row.destination_longitude),
        basePrice: str(row.base_price_idr) ? num(row.base_price_idr) : null,
        isActive: bool(row.active, true),
      };
      if (existing) {
        await prisma.rideRoute.update({ where: { id: existing.id }, data });
        return "updated";
      }
      await prisma.rideRoute.create({ data });
      return "inserted";
    });

    // Current Prisma schema stores one SEO row per unique pageType/referenceId.
    // We preserve all 10 locales by namespacing referenceId with the locale.
    await eachRow("SEO", async (row) => {
      requireFields(row, ["page_type", "reference_id", "locale", "meta_title", "meta_description"]);
      const pageType = str(row.page_type);
      const referenceId = `${str(row.reference_id)}#${str(row.locale).toLowerCase()}`;
      const existing = await prisma.seoMetadata.findUnique({ where: { pageType_referenceId: { pageType, referenceId } } });
      const data = {
        pageType,
        referenceId,
        metaTitle: str(row.meta_title),
        metaDescription: str(row.meta_description),
        ogImage: imageProxy(row.og_image_drive_id) ?? existing?.ogImage ?? null,
        canonical: str(row.canonical_path) || null,
        shouldIndex: bool(row.index, true),
      };
      if (existing) {
        await prisma.seoMetadata.update({ where: { id: existing.id }, data });
        return "updated";
      }
      await prisma.seoMetadata.create({ data });
      return "inserted";
    });

    // These tabs are intentionally read + validated now. They remain editorial metadata until
    // their dedicated PostgreSQL models are introduced in the next CMS sprint.
    for (const sheet of VALIDATED_SHEETS) {
      const rows = rowsBySheet.get(sheet) ?? [];
      summary[sheet].staged = rows.length;
    }

    const status = failed === 0 ? "SUCCESS" : inserted + updated > 0 ? "PARTIAL" : "FAILED";
    await prisma.syncLog.update({
      where: { id: log.id },
      data: {
        status,
        completedAt: new Date(),
        insertedCount: inserted,
        updatedCount: updated,
        failedCount: failed,
        errorLog: errors,
      },
    });

    return {
      ok: status !== "FAILED",
      status,
      summary,
      errors,
      inserted,
      updated,
      failed,
      durationMs: Date.now() - started,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sinkronisasi berhenti karena error tidak dikenal.";
    errors.push({ sheet: "SYSTEM", message });
    failed += 1;
    await prisma.syncLog.update({
      where: { id: log.id },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        insertedCount: inserted,
        updatedCount: updated,
        failedCount: failed,
        errorLog: errors,
      },
    }).catch(() => undefined);

    return {
      ok: false,
      status: "FAILED",
      summary,
      errors,
      inserted,
      updated,
      failed,
      durationMs: Date.now() - started,
    };
  }
}
