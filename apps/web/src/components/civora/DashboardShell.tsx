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
import { Button, cn } from "@/components/ui/primitives";

const SIDEBAR_LINKS = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/dashboard/reports/new", label: "Buat Laporan Baru", icon: PlusCircle },
  { href: "/dashboard/reports", label: "Kelola & Verifikasi Laporan", icon: ClipboardList },
  { href: "/dashboard/action-network", label: "Action Network & Kegiatan", icon: HandHeart },
  { href: "/dashboard/voice", label: "CIVORA Voice (Usulan)", icon: Megaphone },
  { href: "/dashboard/organizations", label: "Organisasi & Verifikasi", icon: Building2 },
  { href: "/dashboard/notifications", label: "Notifikasi", icon: Bell },
  { href: "/dashboard/profile", label: "Profil & Kontribusi", icon: UserCircle2 },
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

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6F2] text-sm text-[#586970]">
        Memuat ruang kerja CIVORA...
      </div>
    );
  }

  const verifiedOrgs = memberships.filter(
    (m) => m.organization && m.organization.verification_status === "verified"
  );

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const navContent = (
    <div className="flex flex-col h-full bg-[#153B50] text-white">
      <div className="px-5 h-16 flex items-center justify-between border-b border-white/10">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-[#70B7A5]" />
          </div>
          <div>
            <span className="font-bold text-sm tracking-tight block">CIVORA</span>
            <span className="text-[10px] text-[#70B7A5]">Workspace</span>
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1 rounded-lg text-white/75 hover:text-white"
          aria-label="Tutup menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4 border-b border-white/10">
        <div className="rounded-xl bg-white/10 p-3 space-y-1.5">
          <div className="text-xs font-semibold text-white truncate">{user.full_name}</div>
          <div className="text-[11px] text-white/70 truncate">{user.email}</div>
          <div className="flex flex-wrap gap-1 pt-1">
            <span className="inline-flex rounded-full bg-[#70B7A5] text-[#172D38] px-2 py-0.5 text-[10px] font-bold uppercase">
              {user.system_role === "admin" ? "Administrator" : "Citizen"}
            </span>
            {verifiedOrgs.map((m) => (
              <span
                key={m.id}
                className="inline-flex rounded-full bg-white/15 text-white px-2 py-0.5 text-[10px] font-medium truncate max-w-full"
              >
                {m.organization?.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {[
          ...SIDEBAR_LINKS,
          ...(user.system_role === "admin"
            ? [{ href: "/dashboard/admin", label: "Panel Admin", icon: ShieldAlert }]
            : []),
        ].map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                active
                  ? "bg-[#167D83] text-white font-semibold shadow-xs"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              )}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.href === "/dashboard/notifications" && unreadNotifications > 0 && (
                <span className="rounded-full bg-[#D85C5C] text-white text-[10px] font-bold px-1.5 py-0.5 tabular-nums">
                  {unreadNotifications}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1.5">
        <Link
          href="/issues"
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs text-white/75 hover:text-white hover:bg-white/10"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Lihat Portal Publik
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs text-white/75 hover:text-white hover:bg-white/10 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Keluar Sesi
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F6F2]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 h-full shadow-2xl">{navContent}</div>
          <div
            className="flex-1 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E2E9E6] px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden px-2.5"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu sidebar"
            >
              <Menu className="w-4 h-4" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-[#172D38] truncate">{title}</h1>
              {subtitle && <p className="text-xs sm:text-sm text-[#586970] truncate">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 max-w-6xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
