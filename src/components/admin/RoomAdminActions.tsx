"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function RoomAdminActions({ id, name, bookingCount }: { id: string; name: string; bookingCount: number }) {
  const router = useRouter(); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function remove() {
    if (bookingCount > 0) return setError("Kamar sudah memiliki booking dan tidak dapat dihapus.");
    if (!window.confirm(`Hapus kamar “${name}”?`)) return;
    setBusy(true); setError("");
    try { const r = await fetch(`/api/admin/rooms/${id}`, { method: "DELETE" }); const p = await r.json().catch(() => ({})) as { error?: string }; if (!r.ok) throw new Error(p.error || "Gagal menghapus kamar."); router.refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "Gagal menghapus kamar."); } finally { setBusy(false); }
  }
  return <div className="admin-row-actions"><button className="admin-action-danger" type="button" onClick={remove} disabled={busy}>{busy ? "Menghapus..." : "Hapus"}</button>{error && <small className="admin-action-error">{error}</small>}</div>;
}
