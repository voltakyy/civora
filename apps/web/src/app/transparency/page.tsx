"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, CheckCircle2, Clock, Download, Printer, ShieldCheck, Users } from "lucide-react";
import { WorkspaceOrPublicShell } from "@/components/civora/WorkspaceOrPublicShell";
import { AnalyticsCharts } from "@/components/civora/AnalyticsCharts";
import { BeforeAfterCard } from "@/components/civora/BeforeAfterCard";
import { CivicMap, MapMarkerPoint } from "@/components/civora/CivicMap";
import {
  Button,
  StatusBadge,
  StudioSectionHead,
  buttonClasses,
} from "@/components/ui/primitives";
import { CountUpValue, MaskedHeadline, RevealStage } from "@/components/ui/motion";
import { IS_STATIC_DEMO, apiFetch } from "@/lib/api";
import { exportDemoCsv } from "@/lib/staticDemoApi";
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
    <WorkspaceOrPublicShell
      title="Observatorium Transparansi & Intelijen Wilayah"
      subtitle="Metrik operasional terbuka, peta wilayah Semarang, grafik sebaran, dan jejak status publik."
    >
      <div className="space-y-8">
        <StudioSectionHead
          label="Kota Semarang · Data Operasional Terbuka"
          meta="Data Operasional Terbuka"
        />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <MaskedHeadline
              immediate
              text="Observatorium Transparansi & Intelijen Wilayah"
              as="h1"
              className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-[-0.03em] text-[#1C2B24] leading-[1.08]"
            />
            <p className="text-xs sm:text-sm text-[#43544B]">
              Metrik operasional terbuka, peta wilayah Semarang, grafik sebaran, dan jejak status publik.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0 no-print">
            {IS_STATIC_DEMO ? (
              <Button variant="outline" size="sm" onClick={exportDemoCsv}>
                <Download className="w-4 h-4" aria-hidden="true" />
                Unduh CSV
              </Button>
            ) : (
              <a
                href="/api/v1/analytics/export.csv"
                download
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Unduh CSV
              </a>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={() => window.print()}
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              Cetak Ringkasan
            </Button>
          </div>
        </div>

        {/* Single Chamfered Dark Cockpit Stage with 4 open rule-divided animated metrics */}
        <RevealStage variant="arch-unfold">
          <section className="rounded-[14px] bg-[#0F2442] text-white p-6 sm:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:divide-x lg:divide-white/15 tabular-nums">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#93C5FD]">
                  <ShieldCheck className="w-4 h-4 text-[#93C5FD]" aria-hidden="true" />
                  <span>Laporan Terverifikasi</span>
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-white">
                  {kpis ? <CountUpValue value={kpis.verified_reports} /> : "..."}
                </div>
                <p className="text-xs text-[#CBD5E1]">
                  Dari {kpis?.total_reports ?? "..."} laporan
                </p>
              </div>

              <div className="space-y-1.5 lg:pl-7">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#93C5FD]">
                  <CheckCircle2 className="w-4 h-4 text-[#5EEAD4]" aria-hidden="true" />
                  <span>Rasio Penyelesaian</span>
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-white">
                  {kpis ? (
                    <CountUpValue value={kpis.resolution_rate_percent} decimals={1} suffix="%" />
                  ) : (
                    "..."
                  )}
                </div>
                <p className="text-xs text-[#CBD5E1]">
                  Tuntas / Terverifikasi ({kpis?.resolved_reports ?? "..."})
                </p>
              </div>

              <div className="space-y-1.5 lg:pl-7">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#93C5FD]">
                  <Clock className="w-4 h-4 text-[#93C5FD]" aria-hidden="true" />
                  <span>Median Penyelesaian</span>
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-white">
                  {kpis ? <CountUpValue value={kpis.median_resolution_hours} suffix=" jam" /> : "..."}
                </div>
                <p className="text-xs text-[#CBD5E1]">
                  Verifikasi hingga selesai
                </p>
              </div>

              <div className="space-y-1.5 lg:pl-7">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#5EEAD4]">
                  <Users className="w-4 h-4 text-[#5EEAD4]" aria-hidden="true" />
                  <span>Dampak Relawan</span>
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-[#5EEAD4]">
                  {kpis ? (
                    <CountUpValue value={kpis.total_volunteer_hours} decimals={1} suffix=" jam" />
                  ) : (
                    "..."
                  )}
                </div>
                <p className="text-xs text-[#CBD5E1]">
                  {kpis?.volunteer_attendances ?? "..."} hadir &middot; {kpis?.completed_activities ?? "..."} aksi
                </p>
              </div>
            </div>
          </section>
        </RevealStage>

        {analytics && (
          <RevealStage variant="slide-up" className="space-y-5">
            <div className="flex items-center gap-2.5">
              <BarChart3 className="w-5 h-5 text-[#163A70]" aria-hidden="true" />
              <h2 className="text-2xl font-semibold text-[#0F172A]">Analitik Kebutuhan Wilayah</h2>
            </div>
            <AnalyticsCharts data={analytics} />
          </RevealStage>
        )}

        {/* Map Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-[#0F172A]">
              Peta Geospasial Permasalahan
            </h2>
            <span className="text-xs font-semibold text-[#163A70] tabular-nums">
              {markers.length} titik aktif
            </span>
          </div>
          <div className="rounded-[12px] overflow-hidden border border-[#E8EDF3] bg-white">
            <CivicMap markers={markers} heightClass="h-[360px]" />
          </div>
        </section>

        {/* Horizontal Carousel Before/After Gallery */}
        {feed && feed.impact_showcase.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#0F172A]">
              Galeri Before / After Kolaboratif
            </h2>
            <div className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-3">
              {feed.impact_showcase.map((item) => (
                <div
                  key={item.impact.id}
                  className="civic-carousel-card w-[90vw] lg:w-[620px] shrink-0 snap-center"
                >
                  <BeforeAfterCard
                    impact={item.impact}
                    activity={item.activity}
                    linkedReport={item.linked_report}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Open Ruled Audit Feed */}
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-semibold text-[#0F172A]">Jejak Audit Status Terbaru</h2>
          <ul className="border-t border-[#E8EDF3] divide-y divide-[#E8EDF3] bg-white rounded-[12px] px-4">
            {(feed?.status_feed || []).map((log) => (
              <li
                key={log.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/issues/${log.report_id}`}
                      className="text-xs font-semibold text-[#163A70] hover:underline tabular-nums"
                    >
                      {log.tracking_code}
                    </Link>
                    <StatusBadge status={log.to_status} />
                    <span className="text-xs sm:text-sm font-semibold text-[#0F172A]">{log.report_title}</span>
                  </div>
                  <p className="text-xs text-[#475467]">{log.note}</p>
                </div>
                <div className="sm:text-right shrink-0">
                  <div className="text-xs font-semibold text-[#0F172A]">
                    {log.actor_org_name || log.actor_name}
                  </div>
                  <div className="text-xs text-[#64748B] tabular-nums">
                    {formatDateTime(log.created_at)}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </WorkspaceOrPublicShell>
  );
}
