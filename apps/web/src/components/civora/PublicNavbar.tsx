"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, LayoutDashboard, Menu, ShieldCheck, X } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { KineticLink, buttonClasses, cn } from "@/components/ui/primitives";

const NAV_ITEMS = [
  { href: "/issues", label: "Laporan" },
  { href: "/community", label: "Action Network" },
  { href: "/voice", label: "CIVORA Voice" },
  { href: "/services", label: "Layanan" },
  { href: "/transparency", label: "Transparansi" },
  { href: "/about", label: "Tentang" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const { user, unreadNotifications } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE4DB]/75 bg-[#FAF8F3]/92 backdrop-blur-sm">
      <a href="#main-content" className="skip-link">
        Langsung ke konten utama
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 min-h-11 group">
          <div className="w-10 h-10 rounded-2xl bg-[#1F6F54] text-white flex items-center justify-center shadow-xs transition-transform duration-300 group-hover:scale-105">
            <ShieldCheck className="w-5 h-5 text-[#F28C38]" aria-hidden="true" />
          </div>
          <div className="leading-none">
            <span className="font-extrabold text-base tracking-tight text-[#1C2B24] block">
              CIVORA
            </span>
            <span className="text-[11px] font-medium text-[#55685E]">
              Rumah Aksi Warga
            </span>
          </div>
        </Link>

        <nav
          aria-label="Utama"
          className="hidden lg:flex items-center gap-1 rounded-full bg-white/95 px-2 py-1.5 border border-[#DCE4DB]/85 shadow-[0_8px_24px_-16px_rgba(28,43,36,0.12)]"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                  active
                    ? "bg-[#1C2B24] text-white font-semibold"
                    : "text-[#43544B] hover:text-[#1C2B24] hover:bg-[#FAF8F3]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              <Link
                href="/dashboard/notifications"
                className="relative min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white border border-[#DCE4DB] text-[#43544B] hover:border-[#1F6F54] hover:text-[#1C2B24] transition-colors"
                aria-label={`Notifikasi${unreadNotifications > 0 ? `, ${unreadNotifications} belum dibaca` : ""}`}
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#A93232] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadNotifications}
                  </span>
                )}
              </Link>
              <Link
                href="/dashboard"
                className={buttonClasses({
                  variant: "secondary",
                  size: "sm",
                  className: "rounded-full px-4",
                })}
              >
                <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                Ruang Kerja
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="civic-studio-link px-2.5 min-h-11 text-sm font-semibold text-[#1C2B24]"
              >
                Masuk
              </Link>
              <KineticLink
                href="/dashboard/reports/new"
                label="Laporkan Isu"
                tone="primary"
              />
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-nav-menu"
          className="lg:hidden inline-flex items-center gap-2 px-3.5 min-h-11 rounded-full bg-white border border-[#DCE4DB] text-sm font-semibold text-[#1C2B24] hover:border-[#1F6F54]"
        >
          {open ? (
            <X className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Menu className="w-4 h-4" aria-hidden="true" />
          )}
          <span>Menu</span>
        </button>
      </div>

      {open && (
        <nav
          id="mobile-nav-menu"
          aria-label="Navigasi seluler"
          className="lg:hidden border-t border-white/10 bg-[#1C2B24] text-[#FAF8F3] px-5 py-6 space-y-2"
        >
          {NAV_ITEMS.map((item, idx) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center justify-between px-4 min-h-12 rounded-2xl text-base font-bold transition-colors",
                  active
                    ? "bg-[#1F6F54] text-white"
                    : "text-[#D8E6DD] hover:bg-white/10 hover:text-white"
                )}
              >
                <span>{item.label}</span>
                <span className="text-xs font-medium text-[#F28C38] tabular-nums">
                  0{idx + 1}
                </span>
              </Link>
            );
          })}
          <div className="pt-4 mt-2 border-t border-white/15 flex flex-col gap-2.5">
            {user ? (
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className={buttonClasses({ variant: "accent", className: "w-full rounded-full" })}
              >
                Buka Ruang Kerja ({user.full_name})
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center justify-center min-h-12 px-5 rounded-full border border-[#CDE7D8]/35 text-white font-semibold text-sm hover:bg-white/10"
                >
                  Masuk / Akun Demo
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className={buttonClasses({ variant: "accent", className: "w-full rounded-full" })}
                >
                  Daftar Akun Warga
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
