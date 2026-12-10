"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardList,
  Compass,
  HandHeart,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { CivicMap, MapMarkerPoint } from "@/components/civora/CivicMap";
import { useAuth } from "@/components/providers/AuthProvider";
import { ActionabilityBadge, StatusBadge, buttonClasses } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { ActionNetworkItem, AnalyticsOverview, Organization, Report } from "@/lib/types";

function DashboardGauge({ percent }: { percent: number | null }) {
  const clamped = percent === null ? 0 : Math.max(0, Math.min(100, percent));
  const r = 46;
  const c = Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <svg
      viewBox="0 0 120 72"
      className="w-32 h-20 overflow-visible shrink-0"
      role="img"
      aria-label={
        percent === null
          ? "Memuat tingkat penyelesaian kota"
          : `Tingkat penyelesaian kota ${percent} persen`
      }
    >
      <path
        d="M 14 60 A 46 46 0 0 1 106 60"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M 14 60 A 46 46 0 0 1 106 60"
        fill="none"
        stroke="#5EEAD4"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1)" }}
      />
      <text
        x="60"
        y="50"
        textAnchor="middle"
        className="fill-white font-bold text-[19px] tabular-nums"
      >
        {percent === null ? "..." : `${percent}%`}
      </text>
      <text
        x="60"
        y="66"
        textAnchor="middle"
        className="fill-[#CBD5E1] text-[8.5px] font-semibold uppercase tracking-wider"
      >
        Resolusi Kota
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
          <span className="px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-semibold text-[#163A70]">
            {roleMeta.title} &middot; Kota Semarang
          </span>
        </div>
      }
    >
      {/* 1. Sovereign Navy Command Summary Banner */}
      <section className="shape-card bg-gradient-to-br from-[#0F2442] via-[#132F5B] to-[#163A70] text-white p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-[#E2E8F0]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5EEAD4]" aria-hidden="true" />
              <span>Halo, {user?.full_name || "Pengguna"} &middot; {roleMeta.title}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
              Ringkasan Operasional Kota Semarang Hari Ini
            </h2>
            <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
              {analytics
                ? `${analytics.kpis.resolved_reports} dari ${analytics.kpis.total_reports} laporan wilayah telah tuntas dengan median waktu penyelesaian ${analytics.kpis.median_resolution_hours} jam.`
                : "Memuat ringkasan operasional laporan, layanan publik, dan aksi relawan Semarang..."}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {can("createReport") && (
                <Link
                  href="/dashboard/reports/new"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0F2442] text-xs font-bold hover:bg-[#EEF3FA] transition-colors"
                >
                  + Buat Laporan Baru
                </Link>
              )}
              {can("manageCampaigns") && roleId === "komunitas" && (
                <Link
                  href="/dashboard/action-network"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/15 border border-white/25 text-white text-xs font-semibold hover:bg-white/25 transition-colors"
                >
                  Kelola Aksi &amp; Shift
                </Link>
              )}
              {can("verifyReportStatus") && roleId === "instansi" && (
                <Link
                  href="/dashboard/reports"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0F2442] text-xs font-bold hover:bg-[#EEF3FA] transition-colors"
                >
                  Antrean Disposisi Dinas
                </Link>
              )}
              {can("manageRbac") && (
                <Link
                  href="/dashboard/admin"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0F2442] text-xs font-bold hover:bg-[#EEF3FA] transition-colors"
                >
                  Manajemen Peran &amp; RBAC
                </Link>
              )}
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-xs font-semibold hover:bg-white/20 transition-colors"
              >
                Direktori Layanan Publik
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-5 bg-white/10 border border-white/15 rounded-[14px] px-5 py-4 shrink-0 self-start lg:self-auto">
            <DashboardGauge percent={analytics ? analytics.kpis.resolution_rate_percent : null} />
            <div className="space-y-2 border-l border-white/15 pl-4 text-xs">
              <div>
                <div className="text-[#CBD5E1]">Sedang Diproses</div>
                <div className="text-base font-bold text-white tabular-nums">
                  {analytics?.kpis.in_progress_reports ?? "-"} Laporan
                </div>
              </div>
              <div>
                <div className="text-[#CBD5E1]">Komunitas Aktif</div>
                <div className="text-base font-bold text-[#5EEAD4] tabular-nums">
                  {analytics?.kpis.active_communities ?? "-"} Mitra
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Four Distinct Accent KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="shape-card bg-white border border-[#E2E8F0] p-4 space-y-2 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#667085]">Laporan Terverifikasi</span>
            <span className="w-8 h-8 rounded-full bg-[#EEF3FA] text-[#163A70] grid place-items-center">
              <ClipboardList className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl font-bold text-[#0F172A] tabular-nums">
            {analytics ? analytics.kpis.verified_reports : "..."}
          </div>
          <div className="text-xs text-[#475467]">
            Dari total {analytics?.kpis.total_reports ?? "-"} laporan masuk
          </div>
        </div>

        <div className="shape-card bg-white border border-[#E2E8F0] p-4 space-y-2 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#667085]">Laporan Tuntas</span>
            <span className="w-8 h-8 rounded-full bg-[#EDF7F5] text-[#0F6D5C] grid place-items-center">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl font-bold text-[#0F172A] tabular-nums">
            {analytics ? analytics.kpis.resolved_reports : "..."}
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
            <div
              className="h-full bg-[#0F6D5C] rounded-full"
              style={{ width: `${analytics?.kpis.resolution_rate_percent ?? 0}%` }}
            />
          </div>
        </div>

        <div className="shape-card bg-white border border-[#E2E8F0] p-4 space-y-2 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#667085]">Jam Aksi Relawan</span>
            <span className="w-8 h-8 rounded-full bg-[#EEF3FA] text-[#163A70] grid place-items-center">
              <HandHeart className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl font-bold text-[#0F172A] tabular-nums">
            {analytics ? `${analytics.kpis.total_volunteer_hours} jam` : "..."}
          </div>
          <div className="text-xs text-[#475467]">
            {analytics?.kpis.volunteer_attendances ?? "-"} kehadiran relawan
          </div>
        </div>

        <div className="shape-card bg-white border border-[#E2E8F0] p-4 space-y-2 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#667085]">Layanan &amp; Aspirasi</span>
            <span className="w-8 h-8 rounded-full bg-[#FEF7EC] text-[#9A5B13] grid place-items-center">
              <Compass className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl font-bold text-[#0F172A] tabular-nums">
            {analytics ? analytics.kpis.total_services + analytics.kpis.total_proposals : "..."}
          </div>
          <div className="text-xs text-[#475467]">
            {memberships.length} keanggotaan organisasi aktif
          </div>
        </div>
      </section>

      {/* 3. Asymmetric Two-Column Operational Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Live Semarang Map + Priority Queue */}
        <div className="lg:col-span-7 space-y-5">
          <section className="shape-card bg-white border border-[#E2E8F0] p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
                  Peta Sebaran Laporan Wilayah Semarang
                </h2>
                <p className="text-xs text-[#667085]">
                  Klik pin untuk melihat detail laporan atau progres tindak lanjut di lapangan.
                </p>
              </div>
              <Link href="/issues" className="text-xs font-semibold text-[#163A70] hover:underline shrink-0">
                Buka Peta Penuh
              </Link>
            </div>
            <div className="rounded-[12px] overflow-hidden border border-[#E2E8F0]">
              <CivicMap
                markers={mapMarkers}
                center={[-7.018, 110.435]}
                zoom={12}
                heightClass="h-60"
              />
            </div>
          </section>

          <section className="shape-card bg-white border border-[#E2E8F0] p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                  <HandHeart className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
                  Antrean CIVORA Action Network
                </h2>
                <p className="text-xs text-[#667085]">
                  Isu terverifikasi yang terhubung ke gerakan relawan dan komunitas Semarang.
                </p>
              </div>
              <Link href="/dashboard/action-network" className="text-xs font-semibold text-[#163A70] hover:underline">
                Lihat semua
              </Link>
            </div>

            <div className="space-y-2.5">
              {actionItems.length === 0 ? (
                <div className="text-xs text-[#667085] py-4">Belum ada antrean aktif.</div>
              ) : (
                actionItems.map((it) => (
                  <div
                    key={it.report.id}
                    className="rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-[6px] bg-[#EDF7F5] border border-[#B7E4DC] text-[#0F5C55] text-[11px] font-semibold tabular-nums">
                          {it.report.tracking_code}
                        </span>
                        <StatusBadge status={it.report.status} />
                        <ActionabilityBadge actionability={it.report.actionability} />
                      </div>
                      <div className="text-sm font-bold text-[#0F172A] truncate">{it.report.title}</div>
                      <div className="text-xs text-[#667085]">{it.report.address_text}</div>
                    </div>
                    <Link
                      href={`/issues/${it.report.id}`}
                      className={buttonClasses({ variant: "outline", size: "sm" })}
                    >
                      Detail
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Category Breakdown + Role-Specific Panel */}
        <aside className="lg:col-span-5 space-y-5">
          <section className="shape-card bg-white border border-[#E2E8F0] p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
                Distribusi Laporan Per Kategori
              </h2>
              <Link href="/transparency" className="text-xs font-semibold text-[#163A70] hover:underline">
                Analitik
              </Link>
            </div>
            {!analytics || analytics.by_category.length === 0 ? (
              <p className="text-xs text-[#667085]">Memuat rincian kategori...</p>
            ) : (
              <div className="space-y-3">
                {analytics.by_category.map((cat) => {
                  const pct = Math.round((cat.count / maxCategoryCount) * 100);
                  return (
                    <div key={cat.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#344054] truncate">{cat.name}</span>
                        <span className="font-bold text-[#0F172A] tabular-nums">{cat.count}</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#EEF3FA] overflow-hidden">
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
            <section className="shape-card bg-white border border-[#E2E8F0] p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
                  Antrean Verifikasi Organisasi
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FEF7EC] text-[#9A5B13] text-xs font-semibold tabular-nums">
                  {pendingOrgs.length} Menunggu
                </span>
              </div>
              {pendingOrgs.length === 0 ? (
                <p className="text-xs text-[#667085]">Semua pengajuan organisasi mitra sudah ditinjau.</p>
              ) : (
                <div className="space-y-2">
                  {pendingOrgs.map((org) => (
                    <div key={org.id} className="rounded-[10px] border border-[#E2E8F0] p-3 text-xs space-y-1">
                      <div className="font-bold text-[#0F172A]">{org.name}</div>
                      <div className="text-[#667085]">{org.description}</div>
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
            <section className="shape-card bg-white border border-[#E2E8F0] p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
                  Laporan Saya Terbaru
                </h2>
                <Link href="/dashboard/reports" className="text-xs font-semibold text-[#163A70] hover:underline">
                  Semua
                </Link>
              </div>
              {myReports.length === 0 ? (
                <p className="text-xs text-[#667085]">Belum ada laporan yang Anda kirimkan.</p>
              ) : (
                <div className="space-y-2">
                  {myReports.map((r) => (
                    <Link
                      key={r.id}
                      href={`/issues/${r.id}`}
                      className="block rounded-[10px] border border-[#E2E8F0] p-3 hover:border-[#163A70] transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#163A70] tabular-nums">{r.tracking_code}</span>
                        <span className="text-[#667085] tabular-nums">{formatDate(r.created_at)}</span>
                      </div>
                      <div className="text-xs font-bold text-[#0F172A] mt-1 truncate">{r.title}</div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          {!can("createReport") && !can("manageRbac") && (
            <section className="shape-card bg-white border border-[#E2E8F0] p-5 space-y-3 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <CheckCircle2 className="w-4 h-4 text-[#0F6D5C]" aria-hidden="true" />
                Akses Cepat Operator Instansi
              </div>
              <p className="text-xs text-[#475467]">
                Gunakan menu Laporan &amp; Disposisi untuk memperbarui status resmi tiket atau buka
                Direktori Layanan untuk verifikasi antrean loket.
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
