"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, ClipboardList, HandHeart, ShieldCheck } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { useAuth } from "@/components/providers/AuthProvider";
import { ActionabilityBadge, StatusBadge, buttonClasses } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { ActionNetworkItem, AnalyticsOverview, Organization, Report } from "@/lib/types";

function DashboardGauge({ percent }: { percent: number | null }) {
  const clamped = percent === null ? 0 : Math.max(0, Math.min(100, percent));
  const r = 52;
  const c = Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <svg
      viewBox="0 0 132 78"
      className="w-36 h-22 overflow-visible shrink-0"
      role="img"
      aria-label={
        percent === null
          ? "Memuat tingkat penyelesaian kota"
          : `Tingkat penyelesaian kota ${percent} persen`
      }
    >
      <path
        d="M 14 66 A 52 52 0 0 1 118 66"
        fill="none"
        stroke="#E2E8F0"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d="M 14 66 A 52 52 0 0 1 118 66"
        fill="none"
        stroke="#163A70"
        strokeWidth="11"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1)" }}
      />
      <text
        x="66"
        y="55"
        textAnchor="middle"
        className="fill-[#0F172A] font-bold text-[20px] tabular-nums"
      >
        {percent === null ? "..." : `${percent}%`}
      </text>
      <text
        x="66"
        y="71"
        textAnchor="middle"
        className="fill-[#667085] text-[8.5px] font-semibold uppercase tracking-wider"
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
    apiFetch<Report[]>("/api/v1/reports?mine=true&limit=5")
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
      title: "Portal Layanan Digital & Ikhtisar Warga",
      sub: "Akses layanan publik Kota Semarang, pantau peta pelaporan sekitar, dan ikuti musyawarah warga.",
    },
    komunitas: {
      title: "Ruang Kerja Kolaborasi Komunitas",
      sub: "Kelola kampanye wilayah, buka shift relawan lapangan, serta pantau laporan yang dapat ditindaklanjuti.",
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

  return (
    <DashboardShell
      title={roleHeader.title}
      subtitle={roleHeader.sub}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-medium text-[#475467]">
            {roleMeta.title} &middot; Kota Semarang
          </span>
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
              Manajemen Peran &amp; Akses
            </Link>
          )}
        </div>
      }
    >
      {/* Flat Hairline KPI Summary Strip */}
      <section className="shape-card bg-white border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0] overflow-hidden shadow-xs">
        <div className="p-4 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">Laporan Terverifikasi</div>
          <div className="text-2xl font-bold text-[#0F172A] tabular-nums">
            {analytics ? analytics.kpis.verified_reports : "..."}
          </div>
          <div className="text-xs text-[#475467]">Dari total {analytics?.kpis.total_reports ?? "-"} laporan</div>
        </div>
        <div className="p-4 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">Rasio Penyelesaian</div>
          <div className="text-2xl font-bold text-[#0F172A] tabular-nums">
            {analytics ? `${analytics.kpis.resolution_rate_percent}%` : "..."}
          </div>
          <div className="text-xs text-[#475467]">{analytics?.kpis.resolved_reports ?? "-"} tuntas Before/After</div>
        </div>
        <div className="p-4 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">Jam Aksi Relawan</div>
          <div className="text-2xl font-bold text-[#0F172A] tabular-nums">
            {analytics ? `${analytics.kpis.total_volunteer_hours}j` : "..."}
          </div>
          <div className="text-xs text-[#475467]">Kolaborasi komunitas &amp; kampus</div>
        </div>
        <div className="p-4 flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">Organisasi Saya</div>
            <div className="text-2xl font-bold text-[#0F172A] tabular-nums">{memberships.length}</div>
            <div className="text-xs text-[#475467]">Keanggotaan aktif</div>
          </div>
          <DashboardGauge percent={analytics ? analytics.kpis.resolution_rate_percent : null} />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Action Network Queue */}
        <section className="lg:col-span-7 shape-card bg-white border border-[#E2E8F0] p-5 space-y-4 shadow-xs">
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
                      <span className="px-2 py-0.5 rounded-[6px] bg-[#EDF7F5] border border-[#B7E4DC] text-[#0F5C55] text-[11px] font-semibold">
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

        {/* Right Column: Role-specific Panel */}
        <aside className="lg:col-span-5 space-y-5">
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
                        <span className="font-semibold text-[#163A70]">{r.tracking_code}</span>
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
