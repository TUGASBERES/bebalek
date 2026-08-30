"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AdminLogoutButton } from "./AdminLogoutButton";

export function AdminMobileNav(){
  const [open,setOpen]=useState(false);
  return <>
    <button className="admin-mobile-menu" aria-label="Admin menu" aria-expanded={open} onClick={()=>setOpen(true)}><span/><span/><span/></button>
    {open && <div className="mobile-drawer-backdrop" onMouseDown={()=>setOpen(false)}>
      <aside className="mobile-drawer admin-mobile-drawer" onMouseDown={e=>e.stopPropagation()}>
        <div className="drawer-head"><Image src="/logo-bebalek.png" alt="Bebalek" width={1448} height={1086} className="brand-logo brand-logo-drawer"/><button className="drawer-close" onClick={()=>setOpen(false)}>×</button></div>
        <p className="drawer-section">Admin Center</p>
        <nav className="drawer-links"><a href="#overview" onClick={()=>setOpen(false)}>Dashboard</a><a href="#operations" onClick={()=>setOpen(false)}>Operasional</a><a href="#content" onClick={()=>setOpen(false)}>Konten</a><a href="#google" onClick={()=>setOpen(false)}>Google CMS</a></nav>
        <p className="drawer-section">Akses</p><nav className="drawer-links"><Link href="/id">Buka Website</Link></nav>
        <div style={{marginTop:16}}><AdminLogoutButton/></div>
      </aside>
    </div>}
  </>;
}
