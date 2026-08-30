"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { languageOptions, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";

export function LanguageSelector({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const t = getMessages(locale);
  const active = languageOptions.find((item) => item.code === locale)!;

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return languageOptions;
    return languageOptions.filter((item) => `${item.nativeName} ${item.englishName} ${item.code}`.toLowerCase().includes(q));
  }, [query]);

  function switchLocale(next: Locale) {
    const segments = pathname.split("/").filter(Boolean);
    if (segments.length && languageOptions.some((item) => item.code === segments[0])) segments[0] = next;
    else segments.unshift(next);
    router.push(`/${segments.join("/")}`);
    setOpen(false);
    setQuery("");
  }

  return (
    <div ref={rootRef} className={`language-picker ${compact ? "language-picker-compact" : ""}`}>
      <button type="button" className="language-trigger" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span aria-hidden="true">◎</span>
        <span>{compact ? active.code.toUpperCase() : active.nativeName}</span>
      </button>
      {open && (
        <div className="language-popover" role="dialog" aria-label={t.language.title}>
          <div className="language-popover-head">
            <strong>{t.language.title}</strong>
            <button type="button" aria-label="Close" onClick={() => setOpen(false)}>×</button>
          </div>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.language.search} autoFocus />
          <div className="language-list">
            {filtered.map((item) => (
              <button type="button" key={item.code} className={item.code === locale ? "active" : ""} onClick={() => switchLocale(item.code)}>
                <span>{item.nativeName}</span><small>{item.englishName}</small>
              </button>
            ))}
            {!filtered.length && <p className="language-empty">{t.language.noResults}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
