"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type UserRole = "CUSTOMER" | "PARTNER";
type UserStatus = "ACTIVE" | "SUSPENDED" | "DISABLED";

export function UserAdminActions({
  userId,
  role,
  status,
  isSelf,
  protectedAccount = false,
}: {
  userId: string;
  role: string;
  status: string;
  isSelf: boolean;
  protectedAccount?: boolean;
}) {
  const router = useRouter();
  const [nextRole, setNextRole] = useState<UserRole>((role === "PARTNER" ? role : "CUSTOMER") as UserRole);
  const [nextStatus, setNextStatus] = useState<UserStatus>((status === "SUSPENDED" || status === "DISABLED" ? status : "ACTIVE") as UserStatus);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role: nextRole, status: nextStatus }),
      });
      const payload = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Perubahan pengguna gagal disimpan.");
      setMessage("Tersimpan");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Perubahan pengguna gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  if (protectedAccount) return <div className="admin-row-actions admin-user-actions"><span className="admin-protected-account">Dilindungi · ADMIN SYSTEM</span></div>;

  return <div className="admin-row-actions admin-user-actions">
    <select aria-label="Role pengguna" value={nextRole} onChange={(event) => setNextRole(event.target.value as UserRole)}>
      <option value="CUSTOMER">Customer</option>
      <option value="PARTNER">Partner</option>
    </select>
    <select aria-label="Status pengguna" value={nextStatus} onChange={(event) => setNextStatus(event.target.value as UserStatus)} disabled={isSelf} title={isSelf ? "Status akun admin yang sedang digunakan tidak dapat diubah dari sini." : undefined}>
      <option value="ACTIVE">Aktif</option>
      <option value="SUSPENDED">Suspended</option>
      <option value="DISABLED">Disabled</option>
    </select>
    <button type="button" onClick={save} disabled={saving}>{saving ? "Menyimpan..." : "Simpan"}</button>
    {message && <small className={message === "Tersimpan" ? "admin-action-ok" : "admin-action-error"}>{message}</small>}
  </div>;
}
