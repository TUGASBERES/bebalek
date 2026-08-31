"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function BookingAdminActions({ id, currentStatus, allowed }: { id: string; currentStatus: string; allowed: string[] }) {
  const router = useRouter(); const [next,setNext]=useState(allowed[0]||""); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
  if (!allowed.length) return <span className="admin-muted">Final: {currentStatus}</span>;
  async function save(){ if(!next)return; setBusy(true);setError("");try{const r=await fetch(`/api/admin/bookings/${id}`,{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({status:next})});const p=await r.json().catch(()=>({})) as {error?:string};if(!r.ok)throw new Error(p.error||"Status booking gagal diubah.");router.refresh();}catch(e){setError(e instanceof Error?e.message:"Status booking gagal diubah.");}finally{setBusy(false);} }
  return <div className="admin-row-actions"><select value={next} onChange={(e)=>setNext(e.target.value)}>{allowed.map((status)=><option key={status} value={status}>{status}</option>)}</select><button type="button" onClick={save} disabled={busy}>{busy?"Menyimpan...":"Ubah"}</button>{error&&<small className="admin-action-error">{error}</small>}</div>;
}
