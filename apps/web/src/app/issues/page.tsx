"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, MapPin, Search, ThumbsUp } from "lucide-react";
import { WorkspaceOrPublicShell } from "@/components/civora/WorkspaceOrPublicShell";
import { CivicMap, MapMarkerPoint } from "@/components/civora/CivicMap";
import {
  ActionabilityBadge,
  EmptyState,
  StatusBadge,
  UrgencyBadge,
  buttonClasses,
  cn,
} from "@/components/ui/primitives";
import { apiFetch, withBasePath } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Category, Region, Report } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

const STATUS_TABS = [
  { value: "", label: "Semua" },
  { value: "verified", label: "Terverifikasi" },
  { value: "in_progress", label: "Diproses" },
  { value: "forwarded_to_authority", label: "Diteruskan" },
  { value: "resolved", label: "Selesai" },
];

export default function IssuesPage() {
  const router = useRouter();
  const { user, can } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [regionId, setRegionId] = useState("");
  const [hoveredReport, setHoveredReport] = useState<Report | null>(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "50" });
      if (search.trim()) params.set("q", search.trim());
      if (status) params.set("status", status);
      if (categoryId) params.set("category_id", categoryId);
      if (regionId) params.set("region_id", regionId);

      const res = await apiFetch<Report[]>(`/api/v1/reports?${params.toString()}`);
      setReports(res.data);
    } catch {
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, [search, status, categoryId, regionId]);

  useEffect(() => {
    const initialQ = new URLSearchParams(window.location.search).get("q");
    if (initialQ) setSearch(initialQ);
    apiFetch<Category[]>("/api/v1/categories?scope=report")
      .then((r) => setCategories(r.data))
      .catch(() => {});
    apiFetch<Region[]>("/api/v1/regions")
      .then((r) => setRegions(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleToggleSupport = async (reportId: string) => {
    if (!user) {
      router.push("/login");
      return;
    }
    try {
      const res = await apiFetch<{ supported: boolean; support_count: number }>(
        `/api/v1/reports/${reportId}/support`,
        { method: "POST" }
      );
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId
            ? {
                ...r,
                user_supported: res.data.supported,
                support_count: res.data.support_count,
              }
            : r
        )
      );
    } catch {
      // ignore network interruptions
    }
  };

  const markers: MapMarkerPoint[] = reports.map((r) => ({
    id: r.id,
    tracking_code: r.tracking_code,
    title: r.title,
    subtitle: r.address_text,
    status: r.status,
    latitude: r.latitude,
    longitude: r.longitude,
    href: `/issues/${r.id}`,
  }));

  const mapCenter: [number, number] = hoveredReport
    ? [hoveredReport.latitude, hoveredReport.longitude]
    : [-7.022, 110.435];

  return (
    <WorkspaceOrPublicShell
      title="Peta & Daftar Laporan Warga Semarang"
      subtitle="Pantau sebaran masalah lapangan, beri dukungan warga, dan lacak status penanganannya."
    >
        {/* Clean Institutional Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-medium text-[#475467] flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-semibold text-[#163A70]">Kota Semarang</span>
              <span aria-hidden="true">&middot;</span>
              <span>Tembalang, Pedurungan, Banyumanik &amp; Semarang Tengah</span>
              <span aria-hidden="true">&middot;</span>
              <span className="font-semibold text-[#0F172A] tabular-nums">{reports.length} titik aktif</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight text-[#0F172A] leading-tight">
              Peta &amp; Daftar Laporan Warga Semarang
            </h1>
            <p className="text-sm text-[#475467]">
              Pantau sebaran masalah lapangan, beri dukungan warga, dan lacak status penanganannya secara langsung.
            </p>
          </div>
          {(can("createReport") || !user) && (
            <Link href="/dashboard/reports/new" className={buttonClasses({ variant: "primary", size: "md" })}>
              Laporkan Masalah
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        {/* Interactive Semarang Map */}
        <section aria-label="Peta interaktif sebaran laporan Kota Semarang" className="shape-card bg-white border border-[#E2E8F0] p-4 space-y-3">
          <div className="rounded-[12px] overflow-hidden border border-[#E2E8F0]">
            <CivicMap
              markers={markers}
              center={mapCenter}
              zoom={hoveredReport ? 15 : 12}
              heightClass="h-[320px] sm:h-[380px] lg:h-[410px]"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475467]">
            <span>
              {hoveredReport
                ? `Menyorot ${hoveredReport.tracking_code}: ${hoveredReport.title} (${hoveredReport.address_text})`
                : "Arahkan kursor ke kartu laporan untuk menyorot titiknya di peta, atau klik pin untuk membuka detail."}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3FA] text-[#163A70] font-semibold tabular-nums">
              {markers.length} titik tampil
            </span>
          </div>
        </section>

        {/* Efficient Search, Dropdowns & Pill Status Tabs */}
        <section aria-label="Filter dan daftar laporan" className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-[#667085] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                aria-label="Cari jalan atau laporan"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari jalan (Jl. Pandanaran, Tembalang...) atau kode CVR"
                className="w-full h-10 pl-10 pr-4 rounded-full border border-[#E2E8F0] bg-white text-sm text-[#0F172A] placeholder:text-[#667085]"
              />
            </div>

            <select
              aria-label="Filter kategori laporan"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="shape-input-studio h-10 px-3.5 border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
            >
              <option value="">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter kecamatan"
              value={regionId}
              onChange={(e) => setRegionId(e.target.value)}
              className="shape-input-studio h-10 px-3.5 border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
            >
              <option value="">Semua Kecamatan</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter status laporan"
          >
            {STATUS_TABS.map((tab) => {
              const active = status === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setStatus(tab.value)}
                  aria-pressed={active}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap",
                    active
                      ? "bg-[#163A70] text-white border-[#163A70]"
                      : "bg-white text-[#475467] border-[#E2E8F0] hover:border-[#CBD5E1] hover:text-[#0F172A]"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Clean Structured Report Cards */}
        {loading ? (
          <div className="py-12 text-center text-sm text-[#475467]">
            Memuat laporan warga Semarang...
          </div>
        ) : reports.length === 0 ? (
          <EmptyState
            title="Tidak ada laporan sesuai filter"
            description="Ubah kata kunci pencarian atau pilih semua status untuk melihat seluruh laporan Semarang."
            action={
              (can("createReport") || !user) ? (
                <Link href="/dashboard/reports/new" className={buttonClasses({ variant: "primary", size: "sm" })}>
                  Laporkan Masalah
                </Link>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {reports.map((rep) => {
              const isHighlighted = hoveredReport?.id === rep.id;
              const coverMedia = rep.media?.[rep.media.length - 1] || rep.media?.[0];
              return (
                <article
                  key={rep.id}
                  onMouseEnter={() => setHoveredReport(rep)}
                  onMouseLeave={() => setHoveredReport(null)}
                  className={cn(
                    "shape-card bg-white border p-5 flex flex-col justify-between gap-4 transition-all",
                    isHighlighted
                      ? "border-[#163A70] shadow-md"
                      : "border-[#E2E8F0] shadow-xs hover:border-[#CBD5E1]"
                  )}
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          title={
                            rep.is_simulated
                              ? "Data Simulasi Pilot Kota Semarang (Techcomfest 2027)"
                              : undefined
                          }
                          className="px-2.5 py-0.5 rounded-[6px] bg-[#EDF7F5] border border-[#B7E4DC] text-[#0F5C55] text-xs font-semibold tabular-nums"
                        >
                          {rep.tracking_code}
                        </span>
                        <StatusBadge status={rep.status} />
                        <ActionabilityBadge actionability={rep.actionability} />
                      </div>
                      <UrgencyBadge
                        urgency={rep.urgency}
                        resolved={rep.status === "resolved" || rep.status === "rejected"}
                      />
                    </div>

                    <div className="flex items-start gap-4">
                      <Link href={`/issues/${rep.id}`} className="flex-1 min-w-0 group space-y-1.5">
                        <h2 className="text-base font-bold text-[#0F172A] group-hover:text-[#163A70] transition-colors leading-snug">
                          {rep.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#475467] line-clamp-2 leading-relaxed">
                          {rep.description}
                        </p>
                      </Link>
                      {coverMedia && (
                        <Link
                          href={`/issues/${rep.id}`}
                          className="w-24 h-20 rounded-[10px] overflow-hidden border border-[#E2E8F0] shrink-0 bg-[#F8FAFC]"
                        >
                          <img
                            src={withBasePath(coverMedia.file_url)}
                            alt={coverMedia.caption || rep.title}
                            className="w-full h-full object-cover"
                          />
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#667085]">
                    <div className="flex flex-wrap items-center gap-3 min-w-0">
                      <span className="inline-flex items-center gap-1.5 truncate max-w-[240px]">
                        <MapPin className="w-3.5 h-3.5 text-[#163A70] shrink-0" aria-hidden="true" />
                        <span className="truncate">{rep.address_text}</span>
                      </span>
                      <span className="tabular-nums">{formatDate(rep.created_at)}</span>
                    </div>

                    <div className="flex items-center gap-4">
                      {(can("createReport") || can("voteProposal") || !user) && (
                        <button
                          type="button"
                          onClick={() => handleToggleSupport(rep.id)}
                          className={cn(
                            "inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums transition-colors",
                            rep.user_supported
                              ? "text-[#163A70] font-bold"
                              : "text-[#475467] hover:text-[#0F172A]"
                          )}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Dukung ({rep.support_count})</span>
                        </button>
                      )}
                      <Link
                        href={`/issues/${rep.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#163A70] hover:text-[#0F2B54]"
                      >
                        <span>Detail</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
    </WorkspaceOrPublicShell>
  );
}
