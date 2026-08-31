"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";

type Region = { id: string; name: string };
type Area = { id: string; regionId: string; name: string };
type PropertyType = { id: string; name: string };
type PropertyInitial = {
  id?: string;
  regionId?: string;
  areaId?: string;
  propertyTypeId?: string;
  name?: string;
  slug?: string;
  shortDescription?: string | null;
  description?: string | null;
  address?: string;
  postalCode?: string | null;
  latitude?: number;
  longitude?: number;
  googlePlaceId?: string | null;
  checkinTime?: string;
  checkoutTime?: string;
  featuredImage?: string | null;
  driveFolderId?: string | null;
  isBebalekPick?: boolean;
  status?: string;
};

export function PropertyForm({ regions, areas, propertyTypes, initial = {} }: { regions: Region[]; areas: Area[]; propertyTypes: PropertyType[]; initial?: PropertyInitial }) {
  const router = useRouter();
  const [regionId, setRegionId] = useState(initial.regionId || regions[0]?.id || "");
  const initialAreas = areas.filter((area) => area.regionId === (initial.regionId || regions[0]?.id));
  const [areaId, setAreaId] = useState(initial.areaId || initialAreas[0]?.id || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const filteredAreas = useMemo(() => areas.filter((area) => area.regionId === regionId), [areas, regionId]);
  const editing = Boolean(initial.id);

  function changeRegion(nextRegionId: string) {
    setRegionId(nextRegionId);
    setAreaId(areas.find((area) => area.regionId === nextRegionId)?.id || "");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());
    body.regionId = regionId;
    body.areaId = areaId;
    body.isBebalekPick = form.get("isBebalekPick") === "on" ? "true" : "false";
    try {
      const response = await fetch(editing ? `/api/admin/properties/${initial.id}` : "/api/admin/properties", {
        method: editing ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Properti gagal disimpan.");
      router.push("/admin/properties");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Properti gagal disimpan.");
      setSaving(false);
    }
  }

  if (!regions.length || !areas.length || !propertyTypes.length) {
    return <div className="admin-empty">Master Region, Area, dan Property Type harus tersedia terlebih dahulu. Jalankan seed/Google CMS sync sebelum membuat properti.</div>;
  }

  return <form className="admin-property-form" onSubmit={submit}>
    {error && <div className="form-error">{error}</div>}
    <fieldset><legend>Lokasi & klasifikasi</legend><div className="admin-form-grid">
      <label>Wilayah<select name="regionId" value={regionId} onChange={(event) => changeRegion(event.target.value)} required>{regions.map((region) => <option key={region.id} value={region.id}>{region.name}</option>)}</select></label>
      <label>Area<select name="areaId" value={areaId} onChange={(event) => setAreaId(event.target.value)} required>{filteredAreas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}</select></label>
      <label>Tipe Properti<select name="propertyTypeId" defaultValue={initial.propertyTypeId || propertyTypes[0]?.id} required>{propertyTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select></label>
      <label>Status<select name="status" defaultValue={initial.status || "DRAFT"}><option value="DRAFT">Draft</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></label>
    </div></fieldset>

    <fieldset><legend>Identitas properti</legend><div className="admin-form-grid">
      <label className="admin-form-span-2">Nama Properti<input name="name" defaultValue={initial.name || ""} required minLength={3} placeholder="Contoh: Villa Senggigi Indah" /></label>
      <label className="admin-form-span-2">Slug<input name="slug" defaultValue={initial.slug || ""} placeholder="Kosongkan untuk dibuat otomatis dari nama" /></label>
      <label className="admin-form-span-2">Deskripsi Singkat<textarea name="shortDescription" defaultValue={initial.shortDescription || ""} rows={2} placeholder="Ringkasan singkat untuk kartu Stay" /></label>
      <label className="admin-form-span-2">Deskripsi Lengkap<textarea name="description" defaultValue={initial.description || ""} rows={6} /></label>
    </div></fieldset>

    <fieldset><legend>Alamat & koordinat</legend><div className="admin-form-grid">
      <label className="admin-form-span-2">Alamat<input name="address" defaultValue={initial.address || ""} required /></label>
      <label>Kode Pos<input name="postalCode" defaultValue={initial.postalCode || ""} /></label>
      <label>Google Place ID<input name="googlePlaceId" defaultValue={initial.googlePlaceId || ""} /></label>
      <label>Latitude<input name="latitude" type="number" step="any" defaultValue={initial.latitude ?? ""} required placeholder="-8.4932" /></label>
      <label>Longitude<input name="longitude" type="number" step="any" defaultValue={initial.longitude ?? ""} required placeholder="116.0475" /></label>
    </div></fieldset>

    <fieldset><legend>Operasional & media</legend><div className="admin-form-grid">
      <label>Check-in<input name="checkinTime" type="time" defaultValue={initial.checkinTime || "14:00"} required /></label>
      <label>Check-out<input name="checkoutTime" type="time" defaultValue={initial.checkoutTime || "12:00"} required /></label>
      <label className="admin-form-span-2">URL Gambar Utama<input name="featuredImage" type="text" defaultValue={initial.featuredImage || ""} placeholder="https://... atau /api/media/google/..." /></label>
      <label className="admin-form-span-2">Google Drive Folder ID<input name="driveFolderId" defaultValue={initial.driveFolderId || ""} /></label>
      <label className="admin-check-label"><input name="isBebalekPick" type="checkbox" defaultChecked={initial.isBebalekPick || false} /> Tandai sebagai Bebalek Pick</label>
    </div></fieldset>

    <div className="admin-form-actions"><button className="admin-primary-button" type="submit" disabled={saving}>{saving ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Tambah Properti"}</button><button className="admin-secondary-button" type="button" onClick={() => router.push("/admin/properties")}>Batal</button></div>
  </form>;
}
