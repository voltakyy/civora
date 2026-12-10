"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Building2,
  ClipboardList,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { CivicMap, MapMarkerPoint } from "@/components/civora/CivicMap";
import { CivicReportCard } from "@/components/civora/CivicReportCard";
import { useAuth } from "@/components/providers/AuthProvider";
import { buttonClasses } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { ActionNetworkItem, AnalyticsOverview, Organization, Report } from "@/lib/types";

function DashboardGauge({ percent }: { percent: number | null }) {
  const clamped = percent === null ? 0 : Math.max(0, Math.min(100, percent));
  const r = 34;
  const c = Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <svg
      viewBox="0 0 88 52"
      className="w-20 h-12 overflow-visible shrink-0"
      role="img"
      aria-label={
        percent === null
          ? "Memuat tingkat penyelesaian kota"
          : `Tingkat penyelesaian kota ${percent} persen`
      }
    >
      <path
        d="M 10 44 A 34 34 0 0 1 78 44"
        fill="none"
        stroke="#E2E8F0"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M 10 44 A 34 34 0 0 1 78 44"
        fill="none"
        stroke="#163A70"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        style={{ transition: "stroke-dashoffset 0.7s cubic-bezier(0.22, 1, 0.36, 1)" }}
      />
      <text
        x="44"
        y="40"
        textAnchor="middle"
        className="fill-[#0F172A] font-bold text-[13px] tabular-nums"
      >
        {percent === null ? "..." : `${percent}%`}
      </text>
    </svg>
  );
}

export default function DashboardOverviewPage() {
  const { user, memberships, roleId, roleMeta, can } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [myReports, setMyReports] = useState<Report[]>([]);
  const [actionItems, setActionItems] = useState<ActionNetworkItem[]>([]);
  const [pendingOrgs, setPendingOrgs] = useState<Organization[]>([]);

  useEffect(() => {
    apiFetch<AnalyticsOverview>("/api/v1/analytics/overview")
      .then((r) => setAnalytics(r.data))
      .catch(() => {});
    apiFetch<Report[]>("/api/v1/reports?mine=true&limit=4")
      .then((r) => setMyReports(r.data))
      .catch(() => {});
    apiFetch<ActionNetworkItem[]>("/api/v1/action-network")
      .then((r) => setActionItems(r.data.slice(0, 3)))
      .catch(() => {});
    if (user?.system_role === "admin") {
      apiFetch<Organization[]>("/api/v1/organizations?verification_status=pending")
        .then((r) => setPendingOrgs(r.data))
        .catch(() => {});
    }
  }, [user]);

  const roleHeader = {
    warga: {
      title: "Ikhtisar Ruang Kerja Warga",
      sub: "Pantau laporan sekitar Semarang, akses layanan publik, dan ikuti musyawarah warga.",
    },
    komunitas: {
      title: "Ruang Kerja Kolaborasi Komunitas",
      sub: "Kelola kampanye wilayah, buka shift relawan lapangan, serta pantau isu yang dapat ditindaklanjuti.",
    },
    instansi: {
      title: "Ruang Kerja Disposisi & Layanan Instansi",
      sub: "Verifikasi antrean laporan warga, proses permohonan layanan dinas, dan pantau kinerja penyelesaian.",
    },
    admin: {
      title: "Pusat Kendali Tata Kelola Kota Semarang",
      sub: "Kelola matriks peran di Administration, verifikasi organisasi mitra, serta awasi audit sistem.",
    },
  }[roleId];

  const mapMarkers: MapMarkerPoint[] = (analytics?.map_points || []).map((pt) => ({
    id: pt.id,
    tracking_code: pt.tracking_code,
    title: pt.title,
    subtitle: `${pt.region} · ${pt.category}`,
    status: pt.status,
    latitude: pt.latitude,
    longitude: pt.longitude,
    href: `/issues/${pt.id}`,
  }));

  const maxCategoryCount = Math.max(
    1,
    ...(analytics?.by_category || []).map((c) => c.count)
  );

  return (
    <DashboardShell
      title={roleHeader.title}
      subtitle={roleHeader.sub}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {can("createReport") && (
            <Link href="/dashboard/reports/new" className={buttonClasses({ variant: "primary", size: "sm" })}>
              + Buat Laporan Baru
            </Link>
          )}
          {can("manageCampaigns") && roleId === "komunitas" && (
            <Link href="/dashboard/action-network" className={buttonClasses({ variant: "outline", size: "sm" })}>
              Kelola Aksi &amp; Shift
            </Link>
          )}
          {can("verifyReportStatus") && roleId === "instansi" && (
            <Link href="/dashboard/reports" className={buttonClasses({ variant: "primary", size: "sm" })}>
              Antrean Disposisi
            </Link>
          )}
          {can("manageRbac") && (
            <Link href="/dashboard/admin" className={buttonClasses({ variant: "primary", size: "sm" })}>
              Matriks Peran &amp; RBAC
            </Link>
          )}
          <Link href="/services" className={buttonClasses({ variant: "outline", size: "sm" })}>
            Direktori Layanan
          </Link>
        </div>
      }
    >
      {/* 1. Unified Clean Horizontal City Ledger Strip (Zero Box-In-Box Gradient Slop) */}
      <section className="rounded-[12px] bg-white border border-[#E8EDF3] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-[#475467]">
            Selamat datang, <strong className="text-[#0F172A]">{user?.full_name || "Pengguna"}</strong>{" "}
            <span className="text-[#CBD5E1]">&middot;</span>{" "}
            <span className="font-medium text-[#163A70]">{roleMeta.title}</span>
          </div>
          <div className="text-xs text-[#64748B] tabular-nums">
            {analytics
              ? `Median selesai ${analytics.kpis.median_resolution_hours} jam · ${analytics.kpis.in_progress_reports} sedang diproses`
              : "Kota Semarang · Pilot Aktif"}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#F1F5F9]">
          <div className="p-4 sm:p-5 space-y-1">
            <div className="text-xs font-medium text-[#64748B]">Laporan Terverifikasi</div>
            <div className="text-2xl font-bold text-[#0F172A] tabular-nums">
              {analytics ? analytics.kpis.verified_reports : "..."}
            </div>
            <div className="text-xs text-[#64748B]">Dari {analytics?.kpis.total_reports ?? "-"} masuk</div>
          </div>

          <div className="p-4 sm:p-5 space-y-1.5">
            <div className="text-xs font-medium text-[#64748B]">Laporan Tuntas</div>
            <div className="text-2xl font-bold text-[#0F6D5C] tabular-nums">
              {analytics ? analytics.kpis.resolved_reports : "..."}
            </div>
            <div className="w-full h-1 rounded-full bg-[#EFF3F8] overflow-hidden">
              <div
                className="h-full bg-[#0F6D5C] rounded-full"
                style={{ width: `${analytics?.kpis.resolution_rate_percent ?? 0}%` }}
              />
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-1">
            <div className="text-xs font-medium text-[#64748B]">Jam Aksi Relawan</div>
            <div className="text-2xl font-bold text-[#0F172A] tabular-nums">
              {analytics ? `${analytics.kpis.total_volunteer_hours}j` : "..."}
            </div>
            <div className="text-xs text-[#64748B]">
              {analytics?.kpis.active_communities ?? "-"} komunitas aktif
            </div>
          </div>

          <div className="p-4 sm:p-5 flex items-center justify-between gap-2">
            <div className="space-y-1">
              <div className="text-xs font-medium text-[#64748B]">Resolusi Kota</div>
              <div className="text-sm font-semibold text-[#0F172A] tabular-nums">
                {memberships.length} Mitra Aktif
              </div>
              <div className="text-xs text-[#64748B]">Target layanan</div>
            </div>
            <DashboardGauge percent={analytics ? analytics.kpis.resolution_rate_percent : null} />
          </div>
        </div>
      </section>

      {/* 2. Clean Two-Column Workspace (No Nested Box-Inside-Box!) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Map Frame */}
          <section className="rounded-[12px] bg-white border border-[#E8EDF3] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
                Peta Sebaran Laporan Wilayah Semarang
              </h2>
              <Link href="/issues" className="text-xs font-semibold text-[#163A70] hover:underline shrink-0">
                Buka Peta Penuh
              </Link>
            </div>
            <div className="rounded-[10px] overflow-hidden border border-[#E8EDF3]">
              <CivicMap
                markers={mapMarkers}
                center={[-7.018, 110.435]}
                zoom={12}
                heightClass="h-64"
              />
            </div>
          </section>

          {/* Direct Canvas Cards (Not wrapped inside an extra box!) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">
                  Antrean Prioritas &amp; Action Network
                </h2>
                <p className="text-xs text-[#64748B]">
                  Laporan terverifikasi yang dapat dipantau atau ditindaklanjuti bersama komunitas.
                </p>
              </div>
              <Link href="/dashboard/action-network" className="text-xs font-semibold text-[#163A70] hover:underline shrink-0">
                Lihat Semua &rarr;
              </Link>
            </div>

            {actionItems.length === 0 ? (
              <div className="rounded-[12px] bg-white border border-[#E8EDF3] p-6 text-xs text-[#64748B]">
                Belum ada antrean aktif.
              </div>
            ) : (
              <div className="space-y-3">
                {actionItems.map((it) => (
                  <CivicReportCard key={it.report.id} report={it.report} />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Side Column: Category Ledger + Clean Role Panel */}
        <aside className="lg:col-span-4 space-y-5">
          <section className="rounded-[12px] bg-white border border-[#E8EDF3] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
                Distribusi Per Kategori
              </h2>
              <Link href="/transparency" className="text-xs font-semibold text-[#163A70] hover:underline">
                Analitik
              </Link>
            </div>
            {!analytics || analytics.by_category.length === 0 ? (
              <p className="text-xs text-[#64748B]">Memuat rincian kategori...</p>
            ) : (
              <div className="space-y-3">
                {analytics.by_category.map((cat) => {
                  const pct = Math.round((cat.count / maxCategoryCount) * 100);
                  return (
                    <div key={cat.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#334155] truncate">{cat.name}</span>
                        <span className="font-semibold text-[#0F172A] tabular-nums">{cat.count}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#EFF3F8] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#163A70]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {can("manageRbac") && (
            <section className="rounded-[12px] bg-white border border-[#E8EDF3] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
                  Verifikasi Organisasi
                </h2>
                <span className="text-xs font-semibold text-[#B45309] tabular-nums">
                  {pendingOrgs.length} menunggu
                </span>
              </div>
              {pendingOrgs.length === 0 ? (
                <p className="text-xs text-[#64748B]">Semua pengajuan organisasi mitra sudah ditinjau.</p>
              ) : (
                <div className="divide-y divide-[#F1F5F9]">
                  {pendingOrgs.map((org) => (
                    <div key={org.id} className="py-2.5 text-xs space-y-0.5">
                      <div className="font-semibold text-[#0F172A]">{org.name}</div>
                      <div className="text-[#64748B] line-clamp-2">{org.description}</div>
                    </div>
                  ))}
                </div>
              )}
              <Link href="/dashboard/organizations" className={buttonClasses({ variant: "outline", size: "sm", className: "w-full" })}>
                <Building2 className="w-4 h-4" aria-hidden="true" />
                Kelola Organisasi
              </Link>
            </section>
          )}

          {can("createReport") && (
            <section className="rounded-[12px] bg-white border border-[#E8EDF3] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
                  Laporan Saya Terbaru
                </h2>
                <Link href="/dashboard/reports" className="text-xs font-semibold text-[#163A70] hover:underline">
                  Semua
                </Link>
              </div>
              {myReports.length === 0 ? (
                <p className="text-xs text-[#64748B]">Belum ada laporan yang Anda kirimkan.</p>
              ) : (
                <div className="divide-y divide-[#F1F5F9]">
                  {myReports.map((r) => (
                    <Link
                      key={r.id}
                      href={`/issues/${r.id}`}
                      className="block py-2.5 group"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[#64748B] tabular-nums">{r.tracking_code}</span>
                        <span className="text-[#64748B] tabular-nums">{formatDate(r.created_at)}</span>
                      </div>
                      <div className="text-xs font-semibold text-[#0F172A] group-hover:text-[#163A70] mt-0.5 truncate">
                        {r.title}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          {!can("createReport") && !can("manageRbac") && (
            <section className="rounded-[12px] bg-white border border-[#E8EDF3] p-5 space-y-3">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Akses Cepat Operator Instansi
              </h2>
              <p className="text-xs text-[#475467] leading-relaxed">
                Gunakan menu Laporan &amp; Disposisi untuk memperbarui status resmi tiket atau buka
                Direktori Layanan untuk memverifikasi antrean loket.
              </p>
              <div className="flex flex-col gap-2">
                <Link href="/dashboard/reports" className={buttonClasses({ variant: "primary", size: "sm" })}>
                  Kelola Disposisi Tiket
                </Link>
                <Link href="/transparency" className={buttonClasses({ variant: "outline", size: "sm" })}>
                  Audit &amp; Ekspor CSV
                </Link>
              </div>
            </section>
          )}
        </aside>
      </div>
    </DashboardShell>
  );
}
