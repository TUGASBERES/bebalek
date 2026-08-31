"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type RoomInitial = {
  id?: string; name?: string; slug?: string; description?: string | null; capacity?: number; totalRooms?: number;
  partnerNetRate?: number | null; approvalMarkup?: number; retailMarkup?: number; rateStatus?: string; isActive?: boolean;
};

function rupiah(value: number) { return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value || 0); }

export function RoomPriceForm({ propertyId, initial = {}, compact = false }: { propertyId: string; initial?: RoomInitial; compact?: boolean }) {
  const router = useRouter();
  const editing = Boolean(initial.id);
  const [net, setNet] = useState(initial.partnerNetRate ?? 0);
  const [approval, setApproval] = useState(initial.approvalMarkup ?? 0);
  const [retail, setRetail] = useState(initial.retailMarkup ?? 0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const approvedBase = useMemo(() => Number(net || 0) + Number(approval || 0), [net, approval]);
  const selling = approvedBase + Number(retail || 0);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError("");
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());
    body.propertyId = propertyId;
    body.partnerNetRate = String(net); body.approvalMarkup = String(approval); body.retailMarkup = String(retail);
    body.isActive = form.get("isActive") === "on" ? "true" : "false";
    try {
      const response = await fetch(editing ? `/api/admin/rooms/${initial.id}` : "/api/admin/rooms", {
        method: editing ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
      });
      const payload = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Kamar gagal disimpan.");
      if (!editing) event.currentTarget.reset();
      router.refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Kamar gagal disimpan."); }
    finally { setSaving(false); }
  }

  return <form className={`admin-property-form room-price-form${compact ? " room-price-form-compact" : ""}`} onSubmit={submit}>
    {error && <div className="form-error">{error}</div>}
    <div className="admin-form-grid">
      <label>Nama Kamar<input name="name" defaultValue={initial.name || ""} required placeholder="Deluxe Room" /></label>
      <label>Slug<input name="slug" defaultValue={initial.slug || ""} placeholder="otomatis dari nama" /></label>
      <label>Kapasitas<input name="capacity" type="number" min="1" max="50" defaultValue={initial.capacity ?? 2} required /></label>
      <label>Jumlah Kamar<input name="totalRooms" type="number" min="1" defaultValue={initial.totalRooms ?? 1} required /></label>
      <label>Net Rate Mitra<input name="partnerNetRate" type="number" min="0" step="1000" value={net} onChange={(e) => setNet(Number(e.target.value))} required /></label>
      <label>Approval Markup<input name="approvalMarkup" type="number" min="0" step="1000" value={approval} onChange={(e) => setApproval(Number(e.target.value))} /></label>
      <label>Retail Markup Bebalek<input name="retailMarkup" type="number" min="0" step="1000" value={retail} onChange={(e) => setRetail(Number(e.target.value))} /></label>
      <label>Status Harga<select name="rateStatus" defaultValue={initial.rateStatus || "DRAFT"}><option value="DRAFT">Draft</option><option value="PENDING_REVIEW">Pending Review</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option></select></label>
      <label className="admin-form-span-2">Deskripsi<textarea name="description" defaultValue={initial.description || ""} rows={2} /></label>
      <label className="admin-check-label"><input name="isActive" type="checkbox" defaultChecked={initial.isActive ?? true} /> Kamar aktif</label>
    </div>
    <div className="price-preview-grid">
      <div><span>Net Mitra</span><strong>{rupiah(Number(net))}</strong></div>
      <div><span>Approved Base</span><strong>{rupiah(approvedBase)}</strong></div>
      <div><span>Harga Publik</span><strong>{rupiah(selling)}</strong></div>
      <div><span>Gross Margin</span><strong>{rupiah(selling - Number(net || 0))}</strong></div>
    </div>
    <div className="admin-form-actions"><button className="admin-primary-button" disabled={saving}>{saving ? "Menyimpan..." : editing ? "Simpan Harga" : "+ Tambah Kamar"}</button></div>
  </form>;
}
