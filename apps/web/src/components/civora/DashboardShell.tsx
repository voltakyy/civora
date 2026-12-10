"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Building2,
  ChevronDown,
  ClipboardList,
  Compass,
  HandHeart,
  HelpCircle,
  Home,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Megaphone,
  Menu,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCircle2,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { GovMasthead } from "@/components/civora/GovMasthead";
import { buttonClasses, cn } from "@/components/ui/primitives";
import { RbacCapabilityKey, canAccessDashboardPath } from "@/lib/rbac";

interface NavItem {
  href: string;
  label: string;
  cap?: RbacCapabilityKey;
  badgeCount?: number;
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  items: NavItem[];
}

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
  const { user, unreadNotifications, loading, roleId, roleMeta, rbacMatrix, can, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    dashboard: true,
    report: true,
    voice: true,
    community: false,
    action: false,
    explore: false,
    admin: true,
  });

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

  const navGroups: NavGroup[] = useMemo(
    () => [
      {
        id: "dashboard",
        label: "Dashboard",
        icon: LayoutDashboard,
        items: [
          { href: "/dashboard", label: "Overview" },
          { href: "/dashboard/notifications", label: "Notifications", badgeCount: unreadNotifications || undefined },
        ],
      },
      {
        id: "report",
        label: "Report",
        icon: ClipboardList,
        items: [
          { href: "/issues", label: "Explore Reports" },
          { href: "/dashboard/reports/new", label: "Create Report", cap: "createReport" },
          { href: "/dashboard/reports", label: "Laporan & Disposisi" },
        ],
      },
      {
        id: "voice",
        label: "Voice",
        icon: Megaphone,
        items: [
          { href: "/voice", label: "Explore Aspirations" },
          { href: "/dashboard/voice", label: "Aspirasi & Diskusi" },
        ],
      },
      {
        id: "community",
        label: "Community & Action",
        icon: HandHeart,
        items: [
          { href: "/community", label: "Public Action Network" },
          { href: "/dashboard/action-network", label: "Kelola Aksi & Relawan" },
          { href: "/dashboard/organizations", label: "Organisasi Mitra" },
        ],
      },
      {
        id: "explore",
        label: "Explore & Transparency",
        icon: Compass,
        items: [
          { href: "/services", label: "Public Services" },
          { href: "/transparency", label: "Transparency & Audit" },
        ],
      },
      {
        id: "settings",
        label: "Settings",
        icon: UserCircle2,
        items: [{ href: "/dashboard/profile", label: "Profil Akun" }],
      },
      {
        id: "admin",
        label: "Administration",
        icon: ShieldAlert,
        items: [{ href: "/dashboard/admin", label: "Manajemen Peran & Akses", cap: "manageRbac" }],
      },
    ],
    [unreadNotifications]
  );

  const visibleGroups = useMemo(
    () =>
      navGroups
        .map((grp) => ({
          ...grp,
          items: grp.items.filter((it) => !it.cap || can(it.cap)),
        }))
        .filter((grp) => grp.items.length > 0),
    [navGroups, can]
  );

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F3F5F9] text-sm text-[#667085]">
        Memuat ruang kerja CIVORA...
      </div>
    );
  }

  const normalizedPath = (pathname || "/").replace(/\/$/, "") || "/";
  const routeAllowed = canAccessDashboardPath(normalizedPath, roleId, rbacMatrix);
  const initials =
    user.full_name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join("") || "CV";

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) return;
    router.push(`/issues?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="min-h-screen flex bg-[#F3F5F9]">
      <a href="#main-content" className="skip-link">
        Langsung ke konten ruang kerja
      </a>

      {/* Backdrop for mobile sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[1100] bg-[#0F172A]/55 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Luminous #F8F9FB Institutional Left Sidebar Rail */}
      <aside
        aria-label="Navigasi modul CIVORA"
        className={cn(
          "fixed inset-y-0 left-0 z-[1200] w-[232px] bg-[#F8F9FB] border-r border-[#E4E7EC] flex flex-col transition-transform duration-200 lg:translate-x-0",
          mobileOpen ? "translate-x-0 shadow-xl" : "-translate-x-full"
        )}
      >
        <div className="px-4 py-3.5 border-b border-[#E4E7EC] flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-[9px] bg-[#0F2442] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#93C5FD]" aria-hidden="true" />
            </div>
            <div className="leading-tight min-w-0">
              <span className="font-bold text-sm tracking-tight text-[#0F172A] block">CIVORA</span>
              <span className="text-[11px] font-medium text-[#667085] block truncate">
                Pemkot Semarang
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden w-8 h-8 rounded-full border border-[#E4E7EC] bg-white inline-flex items-center justify-center text-[#475467]"
            aria-label="Tutup menu"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5 pb-6">
          {visibleGroups.map((grp) => {
            const Icon = grp.icon;
            const hasActiveChild = grp.items.some((it) => pathname === it.href);
            const isOpen = openGroups[grp.id] ?? hasActiveChild;
            return (
              <div
                key={grp.id}
                className={cn(
                  grp.id === "admin" ? "pt-2 mt-2 border-t border-[#E4E7EC]" : ""
                )}
              >
                <button
                  type="button"
                  onClick={() => setOpenGroups((prev) => ({ ...prev, [grp.id]: !isOpen }))}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[10px] text-xs font-semibold text-[#475467] hover:bg-[#EDF1F7] hover:text-[#0F172A]"
                  aria-expanded={isOpen}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-[#163A70]" aria-hidden={true} />
                    <span>{grp.label}</span>
                  </span>
                  <ChevronDown
                    className={cn("w-3.5 h-3.5 text-[#667085] transition-transform", isOpen && "rotate-180")}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <ul className="mt-1 space-y-0.5 pl-2">
                    {grp.items.map((item) => {
                      const active = pathname === item.href;
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              "flex items-center justify-between gap-2 px-3 py-1.5 rounded-[8px] text-[12.5px] transition-colors",
                              active
                                ? "bg-[#EEF3FA] text-[#163A70] font-semibold border border-[#BFDBFE]/70"
                                : "text-[#475467] font-medium hover:bg-[#EDF1F7] hover:text-[#0F172A]"
                            )}
                          >
                            <span className="truncate">{item.label}</span>
                            {typeof item.badgeCount === "number" && item.badgeCount > 0 && (
                              <span className="px-1.5 py-0.5 rounded-full bg-white border border-[#E2E8F0] text-[10px] font-bold text-[#163A70] tabular-nums">
                                {item.badgeCount}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-[#E4E7EC] p-3 space-y-1">
          <Link
            href="/"
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-xs font-medium text-[#475467] hover:bg-[#EDF1F7] hover:text-[#0F172A]"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Beranda Publik</span>
          </Link>
          <Link
            href="/about"
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-xs font-medium text-[#475467] hover:bg-[#EDF1F7] hover:text-[#0F172A]"
          >
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
            <span>Help Center</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-xs font-medium text-[#475467] hover:bg-[#EDF1F7] hover:text-[#0F172A] text-left"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Keluar / Ganti Akun</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 lg:pl-[232px] flex flex-col min-h-screen">
        <GovMasthead fullWidth />

        {/* Sticky White Top Utility Header */}
        <header className="sticky top-0 z-[900] h-14 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-9 h-9 rounded-full border border-[#E2E8F0] bg-white inline-flex items-center justify-center text-[#475467]"
              aria-label="Buka navigasi samping"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
            {pathname !== "/dashboard" && (
              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] text-xs font-semibold text-[#475467] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kembali ke Overview</span>
              </Link>
            )}
          </div>

          <form onSubmit={handleSearchSubmit} className="hidden md:block flex-1 max-w-md">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-[#667085] absolute left-3.5 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari layanan, kode CVR, atau jalan..."
                className="w-full h-9 pl-9 pr-3.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-xs text-[#0F172A] focus:bg-white focus:border-[#163A70] focus:outline-none"
              />
            </div>
          </form>

          <div className="flex items-center gap-2 shrink-0">
            {can("createReport") && (
              <Link
                href="/dashboard/reports/new"
                className={buttonClasses({ variant: "primary", size: "sm", className: "px-3.5 text-xs min-h-9" })}
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Create Report</span>
                <span className="sm:hidden">Lapor</span>
              </Link>
            )}
            <Link
              href="/dashboard/notifications"
              className="relative w-9 h-9 rounded-full bg-white border border-[#E2E8F0] inline-flex items-center justify-center text-[#475467] hover:border-[#CBD5E1] hover:text-[#0F172A]"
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
              className="flex items-center gap-2 rounded-full bg-white border border-[#E2E8F0] pl-3 pr-1.5 py-1 hover:border-[#CBD5E1]"
            >
              <div className="hidden sm:block text-right leading-tight max-w-32">
                <div className="text-xs font-bold text-[#0F172A] truncate">{user.full_name}</div>
                <div className="text-[11px] font-medium text-[#667085] truncate">{roleMeta.title}</div>
              </div>
              <span className="w-8 h-8 rounded-full bg-[#163A70] text-white text-xs font-bold grid place-items-center border-2 border-[#C7D8F0]">
                {initials}
              </span>
            </Link>
          </div>
        </header>

        <main id="main-content" className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 pb-20 lg:pb-8 space-y-5">
          {routeAllowed ? (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3 pb-3.5 border-b border-[#E2E8F0]">
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-[1.6rem] font-extrabold tracking-[-0.03em] text-[#0F172A]">{title}</h1>
                  {subtitle && <p className="mt-1 text-xs sm:text-sm text-[#475467]">{subtitle}</p>}
                </div>
                {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
              </div>
              {children}
            </>
          ) : (
            <section className="shape-card bg-white border border-[#E2E8F0] p-7 max-w-xl space-y-3 shadow-xs">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FEF3F2] border border-[#FECACA] text-[#B42318] text-xs font-semibold">
                Akses Ditolak (403)
              </span>
              <h1 className="text-xl font-bold text-[#0F172A]">
                Peran {roleMeta.title} tidak memiliki kewenangan mengakses halaman ini
              </h1>
              <p className="text-sm text-[#475467]">
                Rute <strong>{pathname}</strong> dilindungi oleh kebijakan hak akses peran CIVORA. Silakan kembali ke
                ringkasan atau masuk dengan akun yang berwenang melalui halaman Login.
              </p>
              <div className="pt-2 flex flex-wrap gap-2">
                <Link href="/dashboard" className={buttonClasses({ variant: "primary", size: "sm" })}>
                  Kembali ke Overview
                </Link>
                <Link href="/login" className={buttonClasses({ variant: "outline", size: "sm" })}>
                  Ganti Akun di Login
                </Link>
              </div>
            </section>
          )}
        </main>

        <footer className="mt-auto border-t border-[#E2E8F0] bg-white px-6 py-3 text-xs text-[#667085] flex flex-wrap items-center justify-between gap-2 mb-14 lg:mb-0">
          <span>Portal Layanan Publik &amp; Partisipasi Warga &middot; Pilot Pemerintah Kota Semarang</span>
          <span>CIVORA &middot; Sistem Terpadu</span>
        </footer>
      </div>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Navigasi Cepat Mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-[950] h-14 bg-white border-t border-[#E2E8F0] grid grid-cols-5"
      >
        {[
          { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
          { href: "/issues", label: "Report", icon: ClipboardList },
          { href: "/voice", label: "Voice", icon: Megaphone },
          { href: "/services", label: "Layanan", icon: BookOpen },
          { href: "/dashboard/profile", label: "Profil", icon: UserCircle2 },
        ].map((tab) => {
          const TabIcon = tab.icon;
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium",
                active ? "text-[#163A70] font-semibold" : "text-[#667085]"
              )}
            >
              <TabIcon className="w-4 h-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
