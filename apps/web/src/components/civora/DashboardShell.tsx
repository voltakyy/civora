"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  ClipboardList,
  ExternalLink,
  HandHeart,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  UserCircle2,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { KineticLink, buttonClasses, cn } from "@/components/ui/primitives";

const NAV_LINKS = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/dashboard/reports/new", label: "Lapor Baru", icon: PlusCircle },
  { href: "/dashboard/reports", label: "Laporan", icon: ClipboardList },
  { href: "/dashboard/action-network", label: "Action Network", icon: HandHeart },
  { href: "/dashboard/voice", label: "Voice", icon: Megaphone },
  { href: "/dashboard/organizations", label: "Organisasi", icon: Building2 },
  { href: "/dashboard/profile", label: "Profil", icon: UserCircle2 },
];

export function DashboardShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, memberships, unreadNotifications, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F3] text-sm text-[#55685E]">
        Memuat ruang kerja CIVORA...
      </div>
    );
  }

  const verifiedOrgs = memberships.filter(
    (m) => m.organization && m.organization.verification_status === "verified"
  );
  const allLinks = [
    ...NAV_LINKS,
    ...(user.system_role === "admin"
      ? [{ href: "/dashboard/admin", label: "Panel Admin", icon: ShieldAlert }]
      : []),
  ];

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3]">
      <a href="#main-content" className="skip-link">
        Langsung ke konten ruang kerja
      </a>

      {/* Cozy heal.me-inspired Top Floating Workspace Navigation */}
      <header className="sticky top-0 z-40 bg-[#FAF8F3]/92 backdrop-blur-sm border-b border-[#DCE4DB]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 shrink-0 min-h-11">
              <div className="w-10 h-10 rounded-2xl bg-[#1F6F54] text-white flex items-center justify-center shadow-xs">
                <ShieldCheck className="w-5 h-5 text-[#F28C38]" aria-hidden="true" />
              </div>
              <div className="leading-none hidden sm:block">
                <span className="font-extrabold text-sm tracking-tight text-[#1C2B24] block">
                  CIVORA
                </span>
                <span className="text-[11px] font-medium text-[#55685E]">Ruang Kerja</span>
              </div>
            </Link>
          </div>

          {/* Center Floating Capsule Navigation (heal.me pattern) */}
          <div className="hidden xl:flex flex-1 min-w-0 justify-center px-2">
            <nav
              aria-label="Navigasi ruang kerja"
              className="inline-flex max-w-full items-center gap-0.5 rounded-full bg-white px-1.5 py-1.5 border border-[#DCE4DB]/85 shadow-[0_8px_24px_-16px_rgba(28,43,36,0.12)] overflow-x-auto"
            >
              {allLinks.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors shrink-0",
                      active
                        ? "bg-[#1C2B24] text-white"
                        : "text-[#43544B] hover:text-[#1C2B24] hover:bg-[#FAF8F3]"
                    )}
                  >
                    <Icon className={cn("w-3.5 h-3.5", active ? "text-[#F28C38]" : "text-[#1F6F54]")} aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/dashboard/notifications"
              className="relative min-w-10 min-h-10 inline-flex items-center justify-center rounded-full bg-white border border-[#DCE4DB] text-[#43544B] hover:border-[#1F6F54] hover:text-[#1C2B24] transition-colors"
              aria-label={`Notifikasi${unreadNotifications > 0 ? `, ${unreadNotifications} belum dibaca` : ""}`}
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#A93232] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotifications}
                </span>
              )}
            </Link>

            <div className="hidden md:flex items-center gap-2.5 rounded-full bg-white border border-[#DCE4DB] pl-3 pr-2 py-1">
              <div className="text-right leading-tight max-w-36">
                <div className="text-xs font-bold text-[#1C2B24] truncate">{user.full_name}</div>
                <div className="text-[10px] font-semibold text-[#1F6F54] truncate">
                  {user.system_role === "admin"
                    ? "Administrator"
                    : verifiedOrgs[0]?.organization?.name || "Warga & Relawan"}
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar Sesi"
                aria-label="Keluar Sesi"
                className="w-8 h-8 rounded-full bg-[#FAF8F3] text-[#43544B] hover:bg-[#FBECEC] hover:text-[#A93232] inline-flex items-center justify-center transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-controls="workspace-mobile-nav"
              className="xl:hidden inline-flex items-center gap-1.5 px-3.5 min-h-10 rounded-full bg-white border border-[#DCE4DB] text-xs font-semibold text-[#1C2B24] hover:border-[#1F6F54]"
            >
              {mobileOpen ? <X className="w-4 h-4" aria-hidden="true" /> : <Menu className="w-4 h-4" aria-hidden="true" />}
              <span>Menu</span>
            </button>
          </div>
        </div>

        {/* Tablet/Mobile Collapsible Drawer */}
        {mobileOpen && (
          <nav
            id="workspace-mobile-nav"
            aria-label="Menu ruang kerja seluler"
            className="xl:hidden border-t border-white/10 bg-[#1C2B24] text-white px-4 py-5 space-y-1.5"
          >
            <div className="px-3 pb-3 mb-2 border-b border-white/15 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">{user.full_name}</div>
                <div className="text-xs text-[#CDE7D8] truncate">{user.email}</div>
              </div>
              <span className="rounded-full bg-[#F28C38] text-[#1C2B24] px-2.5 py-0.5 text-[11px] font-bold uppercase shrink-0">
                {user.system_role === "admin" ? "Admin" : "Warga"}
              </span>
            </div>

            {allLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 min-h-11 rounded-2xl text-sm font-semibold transition-colors",
                    active
                      ? "bg-[#1F6F54] text-white"
                      : "text-[#D8E6DD] hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="w-4 h-4 text-[#F28C38]" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <div className="pt-3 mt-2 border-t border-white/15 flex flex-wrap items-center justify-between gap-2">
              <Link
                href="/issues"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 px-3 min-h-10 text-xs font-semibold text-[#CDE7D8] hover:text-white"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                Portal Publik
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 min-h-10 rounded-full bg-white/10 text-xs font-semibold text-white hover:bg-[#A93232]"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Keluar Sesi
              </button>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1 civic-page-mount max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        {/* Cozy Editorial Workspace Page Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DCE4DB]/80">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1F6F54]">
              <span>Workspace Gotong Royong</span>
              {verifiedOrgs.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="rounded-full bg-[#CDE7D8] text-[#1C2B24] px-2.5 py-0.5 text-[11px] font-bold">
                    {verifiedOrgs.map((m) => m.organization?.name).join(" / ")}
                  </span>
                </>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-[#1C2B24] leading-tight">
              {title}
            </h1>
            {subtitle && <p className="text-sm text-[#43544B] max-w-2xl">{subtitle}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/issues"
              className={buttonClasses({
                variant: "outline",
                size: "sm",
                className: "rounded-full",
              })}
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              Portal Publik
            </Link>
            {actions || <KineticLink href="/dashboard/reports/new" label="Buat Laporan" tone="primary" />}
          </div>
        </div>

        {children}
      </main>
    </div>
  );
}
