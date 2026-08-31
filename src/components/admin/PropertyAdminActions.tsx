"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function PropertyAdminActions({ id, name, bookingCount }: { id: string; name: string; bookingCount: number }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    if (bookingCount > 0) {
      setError("Sudah memiliki booking; ubah menjadi INACTIVE melalui Edit.");
      return;
    }
    if (!window.confirm(`Hapus properti “${name}”? Tindakan ini tidak dapat dibatalkan.`)) return;
    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/properties/${id}`, { method: "DELETE" });
      const payload = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Properti gagal dihapus.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Properti gagal dihapus.");
    } finally {
      setDeleting(false);
    }
  }

  return <div className="admin-row-actions">
    <Link className="admin-action-link" href={`/admin/properties/${id}/edit`}>Edit</Link>
    <Link className="admin-action-link" href={`/admin/properties/${id}/rooms`}>Kamar & Harga</Link>
    <button className="admin-action-danger" type="button" onClick={remove} disabled={deleting}>{deleting ? "Menghapus..." : "Hapus"}</button>
    {error && <small className="admin-action-error">{error}</small>}
  </div>;
}
