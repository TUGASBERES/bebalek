"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminLogoutButton } from "./AdminLogoutButton";

export function AdminMobileNav(){
  const [open,setOpen]=useState(false);
  useEffect(()=>{
    if(!open) return;
    const onKey=(event:KeyboardEvent)=>{ if(event.key === "Escape") setOpen(false); };
    document.body.style.overflow="hidden";
    window.addEventListener("keydown",onKey);
    return ()=>{ document.body.style.overflow=""; window.removeEventListener("keydown",onKey); };
  },[open]);
  return <>
    <button className="admin-mobile-menu" aria-label="Admin menu" aria-expanded={open} onClick={()=>setOpen(true)}><span/><span/><span/></button>
    {open && <div className="mobile-drawer-backdrop" onMouseDown={()=>setOpen(false)}>
      <aside className="mobile-drawer admin-mobile-drawer" onMouseDown={e=>e.stopPropagation()}>
        <div className="drawer-head"><Image src="/logo-bebalek.png" alt="Bebalek" width={1448} height={1086} className="brand-logo brand-logo-drawer"/><button className="drawer-close" aria-label="Tutup menu" onClick={()=>setOpen(false)}>×</button></div>
        <p className="drawer-section">Admin Center</p>
        <nav className="drawer-links">
          <Link href="/admin/dashboard" onClick={()=>setOpen(false)}>Dashboard</Link>
          <Link href="/admin/dashboard#operations" onClick={()=>setOpen(false)}>Operasional</Link>
          <Link href="/admin/dashboard#content" onClick={()=>setOpen(false)}>Konten</Link>
          <Link href="/admin/google" onClick={()=>setOpen(false)}>Google CMS</Link>
        </nav>
        <p className="drawer-section">Akses</p><nav className="drawer-links"><Link href="/id" onClick={()=>setOpen(false)}>Buka Website</Link></nav>
        <div style={{marginTop:16}}><AdminLogoutButton/></div>
      </aside>
    </div>}
  </>;
}
