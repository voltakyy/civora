"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, LayoutDashboard, Menu, ShieldCheck, X } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button, cn } from "@/components/ui/primitives";

const NAV_ITEMS = [
  { href: "/issues", label: "Laporan Publik" },
  { href: "/community", label: "Action Network" },
  { href: "/voice", label: "CIVORA Voice" },
  { href: "/services", label: "Layanan Publik" },
  { href: "/transparency", label: "Transparansi" },
  { href: "/about", label: "Tentang" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const { user, unreadNotifications } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E9E6] bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-[#153B50] text-white flex items-center justify-center shadow-xs">
            <ShieldCheck className="w-5 h-5 text-[#70B7A5]" />
          </div>
          <div className="leading-none">
            <span className="font-bold text-base tracking-tight text-[#153B50] block">CIVORA</span>
            <span className="text-[10px] font-medium text-[#586970] tracking-wide">
              Civic Ecosystem
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors",
                  active
                    ? "bg-[#E8F4F1] text-[#153B50] font-semibold"
                    : "text-[#586970] hover:text-[#153B50] hover:bg-[#F4F6F2]"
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
                className="relative p-2 rounded-xl border border-[#E2E9E6] text-[#586970] hover:text-[#153B50] hover:bg-[#F4F6F2]"
                aria-label="Notifikasi"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D85C5C] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadNotifications}
                  </span>
                )}
              </Link>
              <Link href="/dashboard">
                <Button variant="secondary" size="sm">
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Masuk
                </Button>
              </Link>
              <Link href="/dashboard/reports/new">
                <Button variant="primary" size="sm">
                  Laporkan Isu
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="lg:hidden p-2 rounded-xl border border-[#E2E9E6] text-[#153B50]"
          aria-label="Buka navigasi"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-[#E2E9E6] bg-white px-4 py-4 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "block px-3.5 py-2.5 rounded-xl text-sm font-medium",
                  active ? "bg-[#E8F4F1] text-[#153B50] font-semibold" : "text-[#586970]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-3 border-t border-[#E2E9E6] flex flex-col gap-2">
            {user ? (
              <Link href="/dashboard" onClick={() => setOpen(false)}>
                <Button variant="secondary" className="w-full">
                  Buka Dashboard ({user.full_name})
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Masuk / Akun Demo
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Daftar Warga
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
