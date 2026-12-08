"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, MapPin, Search, ThumbsUp } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { CivicMap, MapMarkerPoint } from "@/components/civora/CivicMap";
import {
  ActionabilityBadge,
  EmptyState,
  KineticLink,
  StatusBadge,
  UrgencyBadge,
} from "@/components/ui/primitives";
import { MaskedHeadline } from "@/components/ui/motion";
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
  const { user } = useAuth();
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
    <div className="min-h-screen flex flex-col bg-[#FAF8F3]">
      <PublicNavbar />

      <main
        id="main-content"
        className="flex-1 civic-page-mount max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 space-y-6"
      >
        {/* Grounded Place + Recency Context Line + Display Headline */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#DCE4DB]">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-medium text-[#55685E] flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-semibold text-[#1F6F54]">Kota Semarang</span>
              <span aria-hidden="true">·</span>
              <span>Tembalang, Pedurungan, Banyumanik &amp; Semarang Tengah</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{reports.length} titik aktif</span>
            </div>
            <MaskedHeadline
              immediate
              text="Peta Laporan Warga Semarang"
              as="h1"
              className="text-3xl sm:text-4xl lg:text-[3rem] font-bold tracking-[-0.025em] text-[#1C2B24] leading-[1.08]"
            />
            <p className="text-sm text-[#43544B]">
              Dari lampu jalan mati di Jl. Pandanaran hingga sumbatan saluran Banyumanik, klik pin untuk melihat tindak lanjutnya.
            </p>
          </div>
          <KineticLink href="/dashboard/reports/new" label="Laporkan Masalah" tone="primary" size="lg" />
        </div>

        {/* HERO MAP FIRST: Large Interactive Semarang Map in Primary Viewport */}
        <section aria-label="Peta interaktif sebaran laporan Kota Semarang" className="space-y-2.5">
          <div className="shape-leaf overflow-hidden border border-[#DCE4DB] bg-white">
            <CivicMap
              markers={markers}
              center={mapCenter}
              zoom={hoveredReport ? 15 : 12}
              heightClass="h-[340px] sm:h-[400px] lg:h-[430px]"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#55685E]">
            <span>
              {hoveredReport
                ? `Menyorot ${hoveredReport.tracking_code}: ${hoveredReport.title} (${hoveredReport.address_text})`
                : "Klik pin warna hijau (selesai), oranye (diteruskan ke dinas), atau abu tua (sedang diproses/terverifikasi)."}
            </span>
            <span className="tabular-nums font-medium text-[#1C2B24]">
              {markers.length} titik tampil
            </span>
          </div>
        </section>

        {/* Quiet Inline Filters & Typographic Underline Status Tabs */}
        <section aria-label="Filter dan daftar laporan" className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-[#55685E] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                aria-label="Cari jalan atau laporan"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari jalan (Jl. Pandanaran, Tembalang...) atau kode CVR"
                className="shape-input-studio w-full h-11 pl-10 pr-4 border border-[#6D8276]/45 bg-white text-sm text-[#1C2B24] placeholder:text-[#55685E]"
              />
            </div>

            <select
              aria-label="Filter kategori laporan"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="shape-input-studio h-11 px-4 border border-[#6D8276]/45 bg-white text-sm text-[#1C2B24]"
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
              className="shape-input-studio h-11 px-4 border border-[#6D8276]/45 bg-white text-sm text-[#1C2B24]"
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
            className="flex flex-wrap items-center gap-6 border-b border-[#DCE4DB]"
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
                  className={`py-2.5 text-xs sm:text-sm border-b-2 transition-colors whitespace-nowrap ${
                    active
                      ? "border-[#1F6F54] text-[#1C2B24] font-bold"
                      : "border-transparent text-[#55685E] font-medium hover:text-[#1C2B24]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Grounded Issues Ledger Below Map */}
        {loading ? (
          <div className="py-12 text-center text-sm text-[#55685E]">
            Memuat laporan warga Semarang...
          </div>
        ) : reports.length === 0 ? (
          <EmptyState
            title="Tidak ada laporan sesuai filter"
            description="Ubah kata kunci pencarian atau pilih semua status untuk melihat seluruh laporan Semarang."
            action={<KineticLink href="/dashboard/reports/new" label="Laporkan Masalah" tone="primary" />}
          />
        ) : (
          <ul className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 divide-y divide-[#DCE4DB] border-b border-[#DCE4DB]">
            {reports.map((rep) => {
              const isHighlighted = hoveredReport?.id === rep.id;
              return (
                <li
                  key={rep.id}
                  data-active={isHighlighted ? "true" : "false"}
                  onMouseEnter={() => setHoveredReport(rep)}
                  onMouseLeave={() => setHoveredReport(null)}
                  className="civic-ruled-row py-5 px-2.5 sm:px-3 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          title={
                            rep.is_simulated
                              ? "Data Simulasi Pilot Kota Semarang (Techcomfest 2027)"
                              : undefined
                          }
                          className="shape-dossier-tag bg-[#1C2B24] text-[#CDE7D8] pl-2.5 py-0.5 text-xs font-bold font-mono tabular-nums"
                        >
                          {rep.tracking_code}
                        </span>
                        <StatusBadge status={rep.status} />
                        <ActionabilityBadge actionability={rep.actionability} />
                      </div>
                      <UrgencyBadge urgency={rep.urgency} />
                    </div>

                    <Link href={`/issues/${rep.id}`} className="block group space-y-1">
                      <h2 className="text-base sm:text-lg font-extrabold text-[#1C2B24] group-hover:text-[#1F6F54] transition-colors leading-snug">
                        {rep.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#43544B] line-clamp-1">
                        {rep.description}
                      </p>
                    </Link>

                    {rep.media && rep.media.length > 0 && (
                      <div className="flex gap-2.5 overflow-x-auto pt-0.5">
                        {rep.media.slice(0, 3).map((m) => (
                          <img
                            key={m.id}
                            src={withBasePath(m.file_url)}
                            alt={m.caption || rep.title}
                            width={112}
                            height={76}
                            className="shape-leaf w-28 h-19 object-cover border border-[#DCE4DB] shrink-0"
                          />
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[#55685E]">
                      <div className="flex flex-wrap items-center gap-3 min-w-0">
                        <span className="inline-flex items-center gap-1.5 truncate max-w-[260px]">
                          <MapPin className="w-3.5 h-3.5 text-[#1F6F54] shrink-0" aria-hidden="true" />
                          <span className="truncate">{rep.address_text}</span>
                        </span>
                        <span className="tabular-nums">{formatDate(rep.created_at)}</span>
                      </div>

                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => handleToggleSupport(rep.id)}
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums transition-colors ${
                            rep.user_supported
                              ? "text-[#1F6F54] font-bold"
                              : "text-[#43544B] hover:text-[#1C2B24]"
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Dukung · {rep.support_count}</span>
                        </button>
                        <Link
                          href={`/issues/${rep.id}`}
                          className="civic-studio-link gap-1 text-xs font-bold text-[#1C2B24]"
                        >
                          <span>Detail</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>

      <Footer />
    </div>
  );
}
