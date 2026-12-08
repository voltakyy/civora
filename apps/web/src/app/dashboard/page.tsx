"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  HandHeart,
  Megaphone,
} from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { useAuth } from "@/components/providers/AuthProvider";
import { ActionabilityBadge, Button, StatusBadge } from "@/components/ui/primitives";
import { CountUpValue, RevealStage } from "@/components/ui/motion";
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
        stroke="#CDE7D8"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d="M 14 66 A 52 52 0 0 1 118 66"
        fill="none"
        stroke="#1F6F54"
        strokeWidth="11"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.22, 1, 0.36, 1)" }}
      />
      <text
        x="66"
        y="55"
        textAnchor="middle"
        className="fill-[#1C2B24] font-extrabold text-[20px] tabular-nums"
        style={{ fontFamily: "var(--font-heading)" }}
      >
        {percent === null ? "..." : `${percent}%`}
      </text>
      <text
        x="66"
        y="71"
        textAnchor="middle"
        className="fill-[#55685E] text-[8.5px] font-semibold uppercase tracking-wider"
      >
        Resolusi Kota
      </text>
    </svg>
  );
}

export default function DashboardOverviewPage() {
  const { user, memberships } = useAuth();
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

  const kpis = analytics?.kpis;
  const verifiedOrgs = memberships.filter((m) => m.organization?.verification_status === "verified");

  return (
    <DashboardShell
      title={`Selamat datang, ${user?.full_name || "Rekan Sipil"}`}
      subtitle="Ringkasan laporan pribadi, aksi komunitas, dan progres wilayah."
    >
      {/* Top heal.me Open Inline Telemetry Leaf + Solara Focal Gauge Arch */}
      <RevealStage variant="curtain" className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        <section className="lg:col-span-8 shape-leaf bg-white border border-[#DCE4DB] p-6 sm:p-8 flex flex-col justify-between gap-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-[#1F6F54]">
                Peran Aktif Ruang Kerja
              </div>
              <div className="text-xl font-extrabold text-[#1C2B24]">
                {user?.system_role === "admin"
                  ? "Administrator Platform CIVORA"
                  : verifiedOrgs.length > 0
                  ? verifiedOrgs.map((m) => m.organization?.name).join(" · ")
                  : "Warga & Relawan (Citizen)"}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/dashboard/reports/new"
                className="shape-stepped-tab border-transparent inline-flex items-center gap-1.5 min-h-10 px-4 bg-[#1F6F54] text-white text-xs font-bold hover:bg-[#175540] transition-colors"
              >
                + Lapor Baru
              </Link>
              <Link
                href="/dashboard/action-network"
                className="shape-stepped-tab inline-flex items-center gap-2 min-h-10 px-4 bg-[#FAF8F3] text-xs font-semibold text-[#1C2B24] hover:border-[#1F6F54] transition-colors"
              >
                <HandHeart className="w-3.5 h-3.5 text-[#1F6F54]" aria-hidden="true" />
                Action Network
              </Link>
              <Link
                href="/dashboard/voice"
                className="shape-stepped-tab inline-flex items-center gap-2 min-h-10 px-4 bg-[#FAF8F3] text-xs font-semibold text-[#1C2B24] hover:border-[#1F6F54] transition-colors"
              >
                <Megaphone className="w-3.5 h-3.5 text-[#F28C38]" aria-hidden="true" />
                CIVORA Voice
              </Link>
            </div>
          </div>

          {/* Open Vertical-Rule Divided Metrics (Zero Inner Grey Boxes!) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-5 border-t border-[#DCE4DB] sm:divide-x sm:divide-[#DCE4DB] tabular-nums">
            <div className="flex items-center gap-4">
              <div className="shape-leaf w-11 h-11 bg-[#FAF8F3] border border-[#DCE4DB] flex items-center justify-center text-[#1C2B24] shrink-0">
                <ClipboardList className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs text-[#55685E]">Laporan Saya</div>
                <div className="text-3xl font-extrabold text-[#1C2B24]">
                  <CountUpValue value={myReports.length} />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 sm:pl-6">
              <div className="shape-chamfer w-11 h-11 bg-[#E9F5EE] flex items-center justify-center text-[#1F6F54] shrink-0">
                <HandHeart className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs text-[#55685E]">Terbuka Aksi</div>
                <div className="text-3xl font-extrabold text-[#1F6F54]">
                  <CountUpValue value={actionItems.length} />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 sm:pl-6">
              <div className="rounded-full w-11 h-11 bg-[#FDF2E6] flex items-center justify-center text-[#9A4F0C] shrink-0">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs text-[#55685E]">Jam Relawan</div>
                <div className="text-3xl font-extrabold text-[#1C2B24]">
                  {kpis ? (
                    <CountUpValue value={kpis.total_volunteer_hours} decimals={1} suffix="j" />
                  ) : (
                    "..."
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Soft Sage Arch Performance Showcase */}
        <section className="lg:col-span-4 shape-arch-soft bg-[#E9F5EE] border border-[#1F6F54]/20 p-6 sm:p-7 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between pt-1">
            <h2 className="text-base font-extrabold text-[#1C2B24]">Kinerja Ekosistem</h2>
            <Link
              href="/transparency"
              className="civic-studio-link text-xs font-bold text-[#1F6F54]"
            >
              Audit Publik
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <DashboardGauge percent={kpis ? kpis.resolution_rate_percent : null} />
            <div className="space-y-1 text-xs text-[#43544B]">
              <div className="font-bold text-[#1C2B24] text-sm tabular-nums">
                {kpis ? `${kpis.resolved_reports}/${kpis.verified_reports} tuntas` : "Menghitung..."}
              </div>
              <p className="leading-relaxed">
                Median waktu selesai{" "}
                <strong className="text-[#1C2B24] tabular-nums">
                  {kpis ? `${kpis.median_resolution_hours} jam` : "..."}
                </strong>
                .
              </p>
            </div>
          </div>

          <div className="shape-chamfer bg-[#1C2B24] text-white px-4 py-3 flex items-center justify-between gap-2 text-xs">
            <span className="text-[#D8E6DD]">Kontribusi Kota</span>
            <span className="font-bold text-[#F28C38] tabular-nums">
              {kpis ? `${kpis.volunteer_attendances} kehadiran relawan` : "Aktif"}
            </span>
          </div>
        </section>
      </RevealStage>

      {user?.system_role === "admin" && pendingOrgs.length > 0 && (
        <div className="shape-leaf border border-[#9A4F0C]/35 bg-[#FDF2E6] p-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm text-[#1C2B24]">
            <Building2 className="w-5 h-5 text-[#9A4F0C]" aria-hidden="true" />
            <span>
              Ada <strong>{pendingOrgs.length} organisasi</strong> menunggu verifikasi administrator.
            </span>
          </div>
          <Link href="/dashboard/organizations">
            <Button size="sm" variant="secondary" className="rounded-full">
              Tinjau Sekarang
            </Button>
          </Link>
        </div>
      )}

      {/* Zero-Box Ruled Split Columns Below */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 pt-2">
        <section className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#DCE4DB]">
            <h2 className="text-base font-extrabold text-[#1C2B24] flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#1F6F54]" aria-hidden="true" />
              Laporan Terbaru Saya
            </h2>
            <Link href="/dashboard/reports" className="civic-studio-link text-xs font-bold text-[#1F6F54]">
              Lihat semua
            </Link>
          </div>
          {myReports.length === 0 ? (
            <div className="shape-leaf bg-[#FFFFFF] border border-[#DCE4DB] p-5 text-sm text-[#43544B] space-y-2">
              <p>Anda belum mengirim laporan. Tandai titik masalah di lingkungan sekitar untuk mulai berkontribusi.</p>
              <Link href="/dashboard/reports/new" className="civic-studio-link font-bold text-[#1F6F54] text-xs">
                Mulai laporkan isu lingkungan
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#DCE4DB]">
              {myReports.map((rep) => (
                <Link
                  key={rep.id}
                  href={`/issues/${rep.id}`}
                  className="civic-ruled-row group block py-3.5 px-3 transition-all"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="shape-dossier-tag bg-[#1C2B24] text-[#F28C38] pl-2.5 py-0.5 text-[11px] font-bold font-mono tabular-nums">
                      {rep.tracking_code}
                    </span>
                    <StatusBadge status={rep.status} />
                  </div>
                  <div className="text-sm font-bold text-[#1C2B24] group-hover:text-[#1F6F54] line-clamp-1">
                    {rep.title}
                  </div>
                  <div className="text-xs text-[#55685E] mt-1 tabular-nums">{formatDate(rep.created_at)}</div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#DCE4DB]">
            <h2 className="text-base font-extrabold text-[#1C2B24] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1F6F54]" aria-hidden="true" />
              Terbuka di Action Network
            </h2>
            <Link
              href="/dashboard/action-network"
              className="civic-studio-link text-xs font-bold text-[#1F6F54]"
            >
              Kelola aksi
            </Link>
          </div>
          {actionItems.length === 0 ? (
            <p className="text-sm text-[#55685E]">Belum ada isu komunitas terbuka saat ini.</p>
          ) : (
            <div className="divide-y divide-[#DCE4DB]">
              {actionItems.map((item) => (
                <div key={item.report.id} className="civic-ruled-row py-3.5 px-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="shape-dossier-tag bg-[#1C2B24] text-[#F28C38] pl-2.5 py-0.5 text-[11px] font-bold font-mono tabular-nums">
                      {item.report.tracking_code}
                    </span>
                    <ActionabilityBadge actionability={item.report.actionability} />
                  </div>
                  <div className="text-sm font-bold text-[#1C2B24] line-clamp-1">
                    {item.report.title}
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#55685E]">
                    <span className="truncate">{item.report.region?.name}</span>
                    <Link
                      href={`/issues/${item.report.id}`}
                      className="civic-studio-link gap-1 font-bold text-[#1C2B24]"
                    >
                      Buka <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
