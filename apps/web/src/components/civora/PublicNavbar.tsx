"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, LayoutDashboard, Menu, ShieldCheck, X } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { GovMasthead } from "@/components/civora/GovMasthead";
import { buttonClasses, cn } from "@/components/ui/primitives";

const NAV_ITEMS = [
  { href: "/services", label: "Layanan Publik" },
  { href: "/issues", label: "Peta Laporan" },
  { href: "/voice", label: "Aspirasi Warga" },
  { href: "/community", label: "Action Network" },
  { href: "/transparency", label: "Transparansi" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const { user, roleMeta, unreadNotifications } = useAuth();
  const [open, setOpen] = useState(false);

  const initials = user?.full_name
    ? user.full_name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w.charAt(0).toUpperCase())
        .join("")
    : "CV";

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="sticky top-0 z-[900]">
      <GovMasthead />
      <header className="border-b border-[#E2E8F0] bg-white">
        <a href="#main-content" className="skip-link">
          Langsung ke konten utama
        </a>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0 min-h-10 group">
            <div className="w-9 h-9 rounded-[10px] bg-[#0F2442] text-white flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
              <ShieldCheck className="w-5 h-5 text-[#93C5FD]" aria-hidden="true" />
            </div>
            <div className="leading-none">
              <span className="font-bold text-base tracking-tight text-[#0F172A] block">
                CIVORA
              </span>
              <span className="text-[11px] font-medium text-[#667085]">
                Pemerintah Kota Semarang
              </span>
            </div>
          </Link>

          <nav aria-label="Utama" className="hidden lg:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "py-2 text-sm whitespace-nowrap transition-colors border-b-2",
                    active
                      ? "border-[#163A70] text-[#163A70] font-semibold"
                      : "border-transparent text-[#475467] font-medium hover:text-[#163A70] hover:border-[#CBD5E1]"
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
                  className="relative w-9 h-9 rounded-full bg-white border border-[#E2E8F0] inline-flex items-center justify-center text-[#475467] hover:border-[#CBD5E1] hover:text-[#0F172A] transition-colors"
                  aria-label={`Notifikasi${unreadNotifications > 0 ? `, ${unreadNotifications} belum dibaca` : ""}`}
                >
                  <Bell className="w-4 h-4" aria-hidden="true" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#B42318] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {unreadNotifications}
                    </span>
                  )}
                </Link>
                <Link
                  href="/dashboard/profile"
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] transition-colors"
                >
                  <span className="w-7 h-7 rounded-full bg-[#0F2442] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    {initials}
                  </span>
                  <div className="leading-tight text-left">
                    <span className="text-xs font-semibold text-[#0F172A] block max-w-[120px] truncate">
                      {user.full_name}
                    </span>
                    <span className="text-[10px] font-medium text-[#163A70] block">
                      {roleMeta.title}
                    </span>
                  </div>
                </Link>
                <Link
                  href="/dashboard"
                  className={buttonClasses({ variant: "primary", size: "sm", className: "px-4" })}
                >
                  <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                  Buka Portal
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={buttonClasses({ variant: "outline", size: "sm", className: "px-4" })}
                >
                  Masuk
                </Link>
                <Link
                  href="/dashboard"
                  className={buttonClasses({ variant: "primary", size: "sm", className: "px-4" })}
                >
                  Buka Portal
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="lg:hidden w-9 h-9 rounded-full border border-[#E2E8F0] inline-flex items-center justify-center text-[#0F172A] hover:bg-[#F8FAFC]"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-public-menu"
            aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
          >
            {open ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>

        {open && (
          <div
            id="mobile-public-menu"
            className="lg:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-1.5"
          >
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block rounded-[10px] px-3.5 py-2.5 text-sm font-medium",
                    active ? "bg-[#EEF3FA] text-[#163A70] font-semibold" : "text-[#475467] hover:bg-[#F8FAFC]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-3 border-t border-[#E2E8F0] flex flex-col gap-2">
              {user ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 px-3 py-2 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0]">
                    <span className="w-8 h-8 rounded-full bg-[#0F2442] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {initials}
                    </span>
                    <div className="leading-tight min-w-0">
                      <div className="text-xs font-bold text-[#0F172A] truncate">{user.full_name}</div>
                      <div className="text-[11px] text-[#163A70]">{roleMeta.title}</div>
                    </div>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className={buttonClasses({ variant: "primary", className: "w-full" })}
                  >
                    Buka Portal
                  </Link>
                </div>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className={buttonClasses({ variant: "outline", className: "w-full" })}
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className={buttonClasses({ variant: "primary", className: "w-full" })}
                  >
                    Buka Portal
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
