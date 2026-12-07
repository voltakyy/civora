"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, CheckCircle2, Clock, Download, Printer, ShieldCheck, Users } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { AnalyticsCharts } from "@/components/civora/AnalyticsCharts";
import { BeforeAfterCard } from "@/components/civora/BeforeAfterCard";
import { CivicMap, MapMarkerPoint } from "@/components/civora/CivicMap";
import {
  Button,
  SimulationBanner,
  StatusBadge,
  StudioSectionHead,
  buttonClasses,
} from "@/components/ui/primitives";
import { CountUpValue, MaskedHeadline, RevealStage } from "@/components/ui/motion";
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
    <div className="min-h-screen flex flex-col bg-[#FAF8F3]">
      <PublicNavbar />

      <main
        id="main-content"
        className="flex-1 civic-page-mount max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12"
      >
        <StudioSectionHead
          index="M5 · M6"
          label="CIVORA Transparency & Insight"
          meta="Data Operasional Terbuka"
        />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <MaskedHeadline
              immediate
              text="Observatorium Transparansi & Intelijen Wilayah"
              as="h1"
              className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#1C2B24] leading-[1.08]"
            />
            <p className="text-sm sm:text-base text-[#43544B] leading-relaxed">
              Seluruh metrik dihitung langsung dari data operasional basis data CIVORA dengan
              definisi terbuka, tanpa klaim anggaran palsu maupun angka manipulatif.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0 no-print">
            <a
              href="/api/v1/analytics/export.csv"
              download
              className={buttonClasses({ variant: "outline", size: "sm", className: "rounded-full" })}
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Unduh Data CSV
            </a>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => window.print()}
              className="rounded-full"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              Cetak Ringkasan
            </Button>
          </div>
        </div>

        <SimulationBanner compact />

        {/* Single Chamfered Dark Cockpit Stage with 4 open rule-divided animated metrics */}
        <RevealStage variant="arch-unfold">
          <section className="shape-chamfer-lg bg-[#1C2B24] text-white p-7 sm:p-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:divide-x lg:divide-white/15 tabular-nums">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#CDE7D8]">
                  <ShieldCheck className="w-4 h-4 text-[#F28C38]" aria-hidden="true" />
                  <span>Verified Reports</span>
                </div>
                <div className="text-4xl sm:text-5xl font-extrabold text-white">
                  {kpis ? <CountUpValue value={kpis.verified_reports} /> : "..."}
                </div>
                <p className="text-xs text-[#D8E6DD]">
                  Tervalidasi dari {kpis?.total_reports ?? "..."} laporan masuk
                </p>
              </div>

              <div className="space-y-2 lg:pl-8">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F28C38]">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Resolution Rate</span>
                </div>
                <div className="text-4xl sm:text-5xl font-extrabold text-[#F28C38]">
                  {kpis ? (
                    <CountUpValue value={kpis.resolution_rate_percent} decimals={1} suffix="%" />
                  ) : (
                    "..."
                  )}
                </div>
                <p className="text-xs text-[#D8E6DD]">
                  (Resolved / Verified) x 100% ({kpis?.resolved_reports ?? "..."} selesai)
                </p>
              </div>

              <div className="space-y-2 lg:pl-8">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#CDE7D8]">
                  <Clock className="w-4 h-4 text-[#F28C38]" aria-hidden="true" />
                  <span>Median Resolution Time</span>
                </div>
                <div className="text-4xl sm:text-5xl font-extrabold text-white">
                  {kpis ? <CountUpValue value={kpis.median_resolution_hours} suffix=" jam" /> : "..."}
                </div>
                <p className="text-xs text-[#D8E6DD]">
                  Median durasi dari verifikasi hingga tuntas
                </p>
              </div>

              <div className="space-y-2 lg:pl-8">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#CDE7D8]">
                  <Users className="w-4 h-4 text-[#F28C38]" aria-hidden="true" />
                  <span>Volunteer Impact</span>
                </div>
                <div className="text-4xl sm:text-5xl font-extrabold text-[#CDE7D8]">
                  {kpis ? (
                    <CountUpValue value={kpis.total_volunteer_hours} decimals={1} suffix=" jam" />
                  ) : (
                    "..."
                  )}
                </div>
                <p className="text-xs text-[#D8E6DD]">
                  {kpis?.volunteer_attendances ?? "..."} hadir di {kpis?.completed_activities ?? "..."} aksi selesai
                </p>
              </div>
            </div>
          </section>
        </RevealStage>

        {analytics && (
          <RevealStage variant="slide-up" className="space-y-5">
            <div className="flex items-center gap-2.5">
              <BarChart3 className="w-5 h-5 text-[#1F6F54]" aria-hidden="true" />
              <h2 className="text-2xl font-extrabold text-[#1C2B24]">Analitik Kebutuhan Wilayah</h2>
            </div>
            <AnalyticsCharts data={analytics} />
          </RevealStage>
        )}

        {/* Leaf-framed map without outer stacked card wrapper */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-extrabold text-[#1C2B24]">
              Peta Geospasial Permasalahan
            </h2>
            <span className="text-xs font-bold text-[#1F6F54] tabular-nums">
              {markers.length} titik aktif
            </span>
          </div>
          <div className="shape-leaf overflow-hidden border border-[#DCE4DB] bg-white p-2">
            <div className="shape-leaf overflow-hidden">
              <CivicMap markers={markers} heightClass="h-[380px]" />
            </div>
          </div>
        </section>

        {/* Horizontal Carousel Before/After Gallery */}
        {feed && feed.impact_showcase.length > 0 && (
          <section className="space-y-5">
            <h2 className="text-2xl font-extrabold text-[#1C2B24]">
              Galeri Horizontal Before &amp; After Kolaboratif
            </h2>
            <div className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-3">
              {feed.impact_showcase.map((item) => (
                <div
                  key={item.impact.id}
                  className="civic-carousel-card w-[90vw] lg:w-[620px] shrink-0 snap-center shape-arch-soft bg-white border border-[#DCE4DB] p-4"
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
          <div>
            <h2 className="text-2xl font-extrabold text-[#1C2B24]">Jejak Audit Status Terbaru</h2>
            <p className="text-xs sm:text-sm text-[#55685E]">
              Catatan kronologis permanen setiap perpindahan status laporan.
            </p>
          </div>
          <ul className="border-t border-[#DCE4DB] divide-y divide-[#DCE4DB]">
            {(feed?.status_feed || []).map((log) => (
              <li
                key={log.id}
                className="civic-ruled-row py-4 px-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/issues/${log.report_id}`}
                      className="shape-diagonal-tab bg-[#1C2B24] text-[#F28C38] px-2.5 py-0.5 text-xs font-bold tabular-nums"
                    >
                      {log.tracking_code}
                    </Link>
                    <StatusBadge status={log.to_status} />
                    <span className="text-xs sm:text-sm font-bold text-[#1C2B24]">{log.report_title}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#43544B]">{log.note}</p>
                </div>
                <div className="sm:text-right shrink-0">
                  <div className="text-xs font-bold text-[#1C2B24]">
                    {log.actor_org_name || log.actor_name}
                  </div>
                  <div className="text-xs text-[#55685E] tabular-nums">
                    {formatDateTime(log.created_at)}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <Footer />
    </div>
  );
}
