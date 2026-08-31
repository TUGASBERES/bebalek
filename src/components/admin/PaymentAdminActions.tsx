"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function PaymentAdminActions({ id, provider, method, status }: { id: string; provider: string; method: string | null; status: string }) {
  const router = useRouter(); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const manual = provider.toUpperCase() === "MANUAL" || method === "BANK_TRANSFER_MANUAL";
  async function act(action: "approve" | "reject") {
    setBusy(true); setError("");
    try { const r = await fetch(`/api/admin/payments/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ action }) }); const p = await r.json().catch(() => ({})) as { error?: string }; if (!r.ok) throw new Error(p.error || "Pembayaran gagal diperbarui."); router.refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "Pembayaran gagal diperbarui."); } finally { setBusy(false); }
  }
  if (!manual || status !== "PENDING") return <span className="admin-muted">—</span>;
  return <div className="admin-row-actions"><button type="button" onClick={() => act("approve")} disabled={busy}>Konfirmasi</button><button className="admin-action-danger" type="button" onClick={() => act("reject")} disabled={busy}>Tolak</button>{error && <small className="admin-action-error">{error}</small>}</div>;
}
