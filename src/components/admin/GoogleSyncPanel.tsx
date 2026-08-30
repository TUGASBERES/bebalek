"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Connection = { configured: boolean; connected: boolean; detail: string };
type SyncPayload = {
  ok: boolean;
  status: "SUCCESS" | "PARTIAL" | "FAILED";
  inserted: number;
  updated: number;
  failed: number;
  durationMs: number;
  summary: Record<string, { read: number; inserted: number; updated: number; failed: number; staged?: number }>;
  errors: { sheet: string; row?: string; message: string }[];
};

export function GoogleSyncPanel({ sheets, drive }: { sheets: Connection; drive: Connection }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SyncPayload | null>(null);
  const [error, setError] = useState("");
  const ready = sheets.connected && drive.connected;

  async function syncNow() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/google/sync", { method: "POST" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Sinkronisasi gagal.");
      setResult(payload as SyncPayload);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sinkronisasi gagal.");
    } finally {
      setLoading(false);
    }
  }

  return <>
    <div className="integration-grid google-integration-grid">
      <div>
        <span className={sheets.connected ? "status-dot active" : "status-dot"}/>
        <strong>Google Sheets</strong>
        <small>{sheets.detail}</small>
      </div>
      <div>
        <span className={drive.connected ? "status-dot active" : "status-dot"}/>
        <strong>Google Drive</strong>
        <small>{drive.detail}</small>
      </div>
    </div>

    <div className="google-sync-actions">
      <button className="primary-button" disabled={!ready || loading} onClick={syncNow}>
        {loading ? "Menyinkronkan…" : "Sinkronkan Sekarang"}
      </button>
      {!ready && <span>Hubungkan Sheets dan Drive terlebih dahulu.</span>}
    </div>

    {error && <div className="sync-alert sync-alert-error">{error}</div>}

    {result && <div className={`sync-result ${result.status.toLowerCase()}`}>
      <div className="sync-result-head">
        <div><p className="admin-label">HASIL SINKRONISASI</p><h3>{result.status === "SUCCESS" ? "Sinkronisasi selesai." : result.status === "PARTIAL" ? "Selesai dengan catatan." : "Sinkronisasi gagal."}</h3></div>
        <span>{(result.durationMs / 1000).toFixed(1)} detik</span>
      </div>
      <div className="sync-totals">
        <div><strong>{result.inserted}</strong><span>baru</span></div>
        <div><strong>{result.updated}</strong><span>diperbarui</span></div>
        <div><strong>{result.failed}</strong><span>gagal</span></div>
      </div>
      <div className="sync-table-wrap"><table className="sync-table"><thead><tr><th>Sheet</th><th>Dibaca</th><th>Baru</th><th>Update</th><th>Gagal</th><th>Staged</th></tr></thead><tbody>
        {Object.entries(result.summary).map(([name,item]) => <tr key={name}><td>{name}</td><td>{item.read}</td><td>{item.inserted}</td><td>{item.updated}</td><td>{item.failed}</td><td>{item.staged ?? "—"}</td></tr>)}
      </tbody></table></div>
      {result.errors.length > 0 && <div className="sync-errors"><h4>Data yang perlu diperbaiki</h4>{result.errors.slice(0,30).map((item,index)=><div key={`${item.sheet}-${item.row}-${index}`}><strong>{item.sheet}{item.row ? ` · ${item.row}` : ""}</strong><span>{item.message}</span></div>)}</div>}
    </div>}
  </>;
}
