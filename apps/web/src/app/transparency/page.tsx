"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, CheckCircle2, Clock, Download, Printer, ShieldCheck, Users } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { AnalyticsCharts } from "@/components/civora/AnalyticsCharts";
import { BeforeAfterCard } from "@/components/civora/BeforeAfterCard";
import { CivicMap, MapMarkerPoint } from "@/components/civora/CivicMap";
import { Button, SimulationBanner, StatusBadge } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import {
  Activity,
  ActivityImpactReport,
  AnalyticsOverview,
  Report,
  ReportStatus,
} from "@/lib/types";

interface TransparencyFeed {
  status_feed: {
    id: string;
    report_id: string;
    tracking_code: string;
    report_title: string;
    from_status: string;
    to_status: ReportStatus;
    actor_name: string;
    actor_org_name: string;
    note: string;
    created_at: string;
  }[];
  impact_showcase: {
    impact: ActivityImpactReport;
    activity: Activity;
    linked_report?: Report | null;
  }[];
}

export default function TransparencyPage() {
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [feed, setFeed] = useState<TransparencyFeed | null>(null);

  useEffect(() => {
    apiFetch<AnalyticsOverview>("/api/v1/analytics/overview")
      .then((r) => setAnalytics(r.data))
      .catch(() => {});
    apiFetch<TransparencyFeed>("/api/v1/transparency/feed")
      .then((r) => setFeed(r.data))
      .catch(() => {});
  }, []);

  const kpis = analytics?.kpis;
  const markers: MapMarkerPoint[] = (analytics?.map_points || []).map((m) => ({
    id: m.id,
    tracking_code: m.tracking_code,
    title: m.title,
    subtitle: `${m.category} · ${m.region}`,
    status: m.status,
    latitude: m.latitude,
    longitude: m.longitude,
    href: `/issues/${m.id}`,
  }));

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F2]">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#167D83]">
              Modules 5 &amp; 6 · CIVORA Transparency &amp; Insight
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#153B50]">
              Transparansi Publik &amp; Intelijen Kebutuhan Wilayah
            </h1>
            <p className="text-sm text-[#586970] max-w-3xl">
              Seluruh metrik dihitung langsung dari data operasional basis data CIVORA dengan definisi
              terbuka—tanpa klaim anggaran palsu maupun angka manipulatif.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
            <a href="/api/v1/analytics/export.csv" download>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4" />
                Unduh Data CSV
              </Button>
            </a>
            <Button variant="secondary" size="sm" onClick={() => window.print()}>
              <Printer className="w-4 h-4" />
              Cetak Ringkasan
            </Button>
          </div>
        </div>

        <SimulationBanner compact />

        {/* Defined KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div className="civic-card p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#586970]">
              <span>Verified Reports</span>
              <ShieldCheck className="w-4 h-4 text-[#167D83]" />
            </div>
            <div className="text-3xl font-extrabold text-[#153B50]">
              {kpis ? kpis.verified_reports : "—"}
            </div>
            <p className="text-[11px] text-[#7B8B92]">
              Laporan tervalidasi dari total {kpis?.total_reports ?? "—"} laporan masuk
            </p>
          </div>

          <div className="civic-card p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#586970]">
              <span>Resolution Rate</span>
              <CheckCircle2 className="w-4 h-4 text-[#27845B]" />
            </div>
            <div className="text-3xl font-extrabold text-[#27845B]">
              {kpis ? `${kpis.resolution_rate_percent}%` : "—"}
            </div>
            <p className="text-[11px] text-[#7B8B92]">
              (Resolved / Verified) × 100% ({kpis?.resolved_reports ?? "—"} selesai)
            </p>
          </div>

          <div className="civic-card p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#586970]">
              <span>Median Resolution Time</span>
              <Clock className="w-4 h-4 text-[#247BA0]" />
            </div>
            <div className="text-3xl font-extrabold text-[#153B50]">
              {kpis ? `${kpis.median_resolution_hours} jam` : "—"}
            </div>
            <p className="text-[11px] text-[#7B8B92]">
              Median durasi dari verifikasi hingga penyelesaian tuntas
            </p>
          </div>

          <div className="civic-card p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#586970]">
              <span>Volunteer Impact</span>
              <Users className="w-4 h-4 text-[#167D83]" />
            </div>
            <div className="text-3xl font-extrabold text-[#167D83]">
              {kpis ? `${kpis.total_volunteer_hours} jam` : "—"}
            </div>
            <p className="text-[11px] text-[#7B8B92]">
              {kpis?.volunteer_attendances ?? "—"} kehadiran terkonfirmasi di {kpis?.completed_activities ?? "—"} aksi selesai
            </p>
          </div>
        </section>

        {/* Charts */}
        {analytics && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#153B50]" />
              <h2 className="text-xl font-bold text-[#153B50]">Analitik Kebutuhan Wilayah</h2>
            </div>
            <AnalyticsCharts data={analytics} />
          </section>
        )}

        {/* Map */}
        <section className="civic-card p-5 space-y-3">
          <h2 className="text-lg font-bold text-[#153B50]">Peta Geospasial Permasalahan</h2>
          <CivicMap markers={markers} heightClass="h-[360px]" />
        </section>

        {/* Before / After Showcase */}
        {feed && feed.impact_showcase.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-[#153B50]">
              Dokumentasi Before &amp; After Penyelesaian Kolaboratif
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {feed.impact_showcase.map((item) => (
                <BeforeAfterCard
                  key={item.impact.id}
                  impact={item.impact}
                  activity={item.activity}
                  linkedReport={item.linked_report}
                />
              ))}
            </div>
          </section>
        )}

        {/* Immutable Status Audit Feed */}
        <section className="civic-card p-6 space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[#153B50]">Jejak Audit Status Terbaru</h2>
            <p className="text-xs text-[#586970]">
              Catatan kronologis permanen setiap perpindahan status laporan.
            </p>
          </div>
          <div className="divide-y divide-[#E2E9E6]">
            {(feed?.status_feed || []).map((log) => (
              <div
                key={log.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/issues/${log.report_id}`}
                      className="text-xs font-bold text-[#167D83] hover:underline tabular-nums"
                    >
                      {log.tracking_code}
                    </Link>
                    <StatusBadge status={log.to_status} />
                    <span className="text-xs font-semibold text-[#172D38]">{log.report_title}</span>
                  </div>
                  <p className="text-xs text-[#586970]">{log.note}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-medium text-[#172D38]">
                    {log.actor_org_name || log.actor_name}
                  </div>
                  <div className="text-[11px] text-[#7B8B92] tabular-nums">
                    {formatDateTime(log.created_at)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
