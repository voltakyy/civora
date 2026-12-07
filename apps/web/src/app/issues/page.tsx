"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, List, Map as MapIcon, MapPin, Search, ThumbsUp } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { CivicMap, MapMarkerPoint } from "@/components/civora/CivicMap";
import {
  ActionabilityBadge,
  Button,
  EmptyState,
  KineticLink,
  SimulationBadge,
  SimulationBanner,
  StatusBadge,
  StudioSectionHead,
  UrgencyBadge,
} from "@/components/ui/primitives";
import { CountUpValue, MaskedHeadline, RevealStage } from "@/components/ui/motion";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Category, Region, Report } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

const STATUS_CHIPS = [
  { value: "", label: "Semua Status" },
  { value: "verified", label: "Terverifikasi" },
  { value: "in_progress", label: "Dalam Penanganan" },
  { value: "forwarded_to_authority", label: "Diteruskan" },
  { value: "resolved", label: "Selesai" },
];

export default function IssuesPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [regionId, setRegionId] = useState("");
  const [mobileView, setMobileView] = useState<"list" | "map">("list");
  const [hoveredReportId, setHoveredReportId] = useState<string | null>(null);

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
      window.location.href = "/login";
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

  const resolvedCount = reports.filter((r) => r.status === "resolved").length;
  const activeActionCount = reports.filter(
    (r) => r.actionability === "community_solvable" || r.actionability === "hybrid"
  ).length;
  const resolvedRatio = reports.length > 0 ? Math.round((resolvedCount / reports.length) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3]">
      <PublicNavbar />

      <main
        id="main-content"
        className="flex-1 civic-page-mount max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8"
      >
        <StudioSectionHead
          index="M1"
          label="CIVORA Report · Peta & Daftar Isu"
          meta={`${reports.length} Laporan Tampil`}
        />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <MaskedHeadline
              immediate
              text="Peta & Ruang Pantau Laporan Publik"
              as="h1"
              className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#1C2B24] leading-[1.08]"
            />
            <p className="text-sm sm:text-base text-[#43544B] leading-relaxed">
              Pantau seluruh laporan warga secara terbuka di atas daftar ledger tanpa sekat, beri
              dukungan konfirmasi di lapangan, dan lacak titik koordinatnya langsung pada peta.
            </p>
          </div>
          <KineticLink href="/dashboard/reports/new" label="Buat Laporan Baru" tone="primary" size="lg" />
        </div>

        {/* Chamfered Dark Telemetry Spectrum Bar */}
        <RevealStage variant="curtain">
          <div className="shape-chamfer bg-[#1C2B24] text-[#FAF8F3] px-6 sm:px-8 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex flex-wrap items-center gap-8 tabular-nums">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#CDE7D8]">
                  Ditampilkan
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white">
                  <CountUpValue value={reports.length} />
                </div>
              </div>
              <div className="h-8 w-px bg-white/15" aria-hidden="true" />
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#CDE7D8]">
                  Peluang Komunitas
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#F28C38]">
                  <CountUpValue value={activeActionCount} />
                </div>
              </div>
              <div className="h-8 w-px bg-white/15" aria-hidden="true" />
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#CDE7D8]">
                  Tuntas
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white">
                  <CountUpValue value={resolvedCount} />
                </div>
              </div>
            </div>

            <div className="lg:w-72 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#D8E6DD] tabular-nums">
                <span>Rasio Penuntasan Tampil</span>
                <span className="font-bold text-[#F28C38]">{resolvedRatio}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#F28C38] transition-all duration-700"
                  style={{ width: `${Math.max(4, resolvedRatio)}%` }}
                />
              </div>
            </div>
          </div>
        </RevealStage>

        <SimulationBanner compact />

        {/* Unboxed Airy Hairline Filter Toolbar */}
        <div className="py-5 border-y border-[#DCE4DB] space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-[#55685E] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                aria-label="Cari laporan publik"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari judul, kode CVR-2027, atau patokan alamat..."
                className="w-full h-11 pl-10 pr-4 rounded-full border border-[#6D8276]/45 bg-white text-sm text-[#1C2B24] placeholder:text-[#55685E]"
              />
            </div>

            <select
              aria-label="Filter kategori laporan"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-11 px-4 rounded-full border border-[#6D8276]/45 bg-white text-sm text-[#1C2B24]"
            >
              <option value="">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter wilayah"
              value={regionId}
              onChange={(e) => setRegionId(e.target.value)}
              className="h-11 px-4 rounded-full border border-[#6D8276]/45 bg-white text-sm text-[#1C2B24]"
            >
              <option value="">Semua Wilayah</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1" role="group" aria-label="Filter cepat status laporan">
            {STATUS_CHIPS.map((chip) => {
              const active = status === chip.value;
              return (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => setStatus(chip.value)}
                  aria-pressed={active}
                  className={`shape-diagonal-tab min-h-9 px-4 text-xs font-semibold transition-all ${
                    active
                      ? "bg-[#1C2B24] text-[#F28C38] font-bold"
                      : "bg-white text-[#43544B] hover:bg-[#E9F5EE] hover:text-[#1C2B24]"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile View Switcher */}
        <div className="flex lg:hidden gap-2">
          <Button
            variant={mobileView === "list" ? "secondary" : "outline"}
            size="sm"
            className="flex-1 rounded-full"
            onClick={() => setMobileView("list")}
          >
            <List className="w-4 h-4" aria-hidden="true" />
            Daftar ({reports.length})
          </Button>
          <Button
            variant={mobileView === "map" ? "secondary" : "outline"}
            size="sm"
            className="flex-1 rounded-full"
            onClick={() => setMobileView("map")}
          >
            <MapIcon className="w-4 h-4" aria-hidden="true" />
            Peta Sebaran
          </Button>
        </div>

        {/* Unboxed Ruled Editorial Ledger + Sticky Leaf-Framed Map Observatory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div
            className={`lg:col-span-7 ${
              mobileView === "map" ? "hidden lg:block" : "block"
            }`}
          >
            {loading ? (
              <div className="py-12 text-center text-sm text-[#55685E]">
                Memuat laporan publik...
              </div>
            ) : reports.length === 0 ? (
              <EmptyState
                title="Tidak ada laporan sesuai filter"
                description="Coba ubah filter pencarian atau laporkan masalah baru di lokasi sekitar Anda."
                action={<KineticLink href="/dashboard/reports/new" label="Laporkan Masalah" tone="primary" />}
              />
            ) : (
              <ul className="border-t border-[#DCE4DB] divide-y divide-[#DCE4DB]">
                {reports.map((rep, idx) => {
                  const isHighlighted = hoveredReportId === rep.id;
                  return (
                    <li
                      key={rep.id}
                      data-active={isHighlighted ? "true" : "false"}
                      onMouseEnter={() => setHoveredReportId(rep.id)}
                      onMouseLeave={() => setHoveredReportId(null)}
                      className="civic-ruled-row py-6 px-3 sm:px-5 transition-all"
                    >
                      <RevealStage variant="slide-up" delayMs={Math.min(idx * 45, 240)}>
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="shape-diagonal-tab bg-[#1C2B24] text-[#F28C38] px-3 py-0.5 text-xs font-bold tabular-nums">
                                {rep.tracking_code}
                              </span>
                              <StatusBadge status={rep.status} />
                              <ActionabilityBadge actionability={rep.actionability} />
                              <SimulationBadge isSimulated={rep.is_simulated} />
                            </div>
                            <UrgencyBadge urgency={rep.urgency} />
                          </div>

                          <Link href={`/issues/${rep.id}`} className="block group space-y-1.5">
                            <h2 className="text-lg sm:text-xl font-extrabold text-[#1C2B24] group-hover:text-[#1F6F54] transition-colors leading-snug">
                              {rep.title}
                            </h2>
                            <p className="text-sm text-[#43544B] line-clamp-2 leading-relaxed">
                              {rep.description}
                            </p>
                          </Link>

                          {rep.media && rep.media.length > 0 && (
                            <div className="flex gap-2.5 overflow-x-auto pt-1">
                              {rep.media.slice(0, 3).map((m) => (
                                <img
                                  key={m.id}
                                  src={m.file_url}
                                  alt={m.caption || rep.title}
                                  width={120}
                                  height={84}
                                  className="shape-leaf w-32 h-22 object-cover border border-[#DCE4DB] shrink-0 transition-transform duration-300 hover:scale-[1.04]"
                                />
                              ))}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[#55685E]">
                            <div className="flex flex-wrap items-center gap-3 min-w-0">
                              <span className="inline-flex items-center gap-1.5 truncate max-w-[260px]">
                                <MapPin className="w-3.5 h-3.5 text-[#F28C38] shrink-0" aria-hidden="true" />
                                <span className="truncate">{rep.address_text}</span>
                              </span>
                              <span className="tabular-nums">{formatDate(rep.created_at)}</span>
                            </div>

                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => handleToggleSupport(rep.id)}
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 min-h-9 text-xs font-semibold tabular-nums transition-all ${
                                  rep.user_supported
                                    ? "bg-[#CDE7D8] border-[#1F6F54] text-[#1C2B24] scale-105"
                                    : "bg-white border-[#DCE4DB] text-[#43544B] hover:border-[#1F6F54]"
                                }`}
                              >
                                <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{rep.support_count}</span>
                              </button>
                              <Link
                                href={`/issues/${rep.id}`}
                                className="civic-studio-link gap-1 text-xs font-bold text-[#1C2B24] min-h-9"
                              >
                                <span>Detail Audit</span>
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </RevealStage>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <aside
            className={`lg:col-span-5 lg:sticky lg:top-24 ${
              mobileView === "list" ? "hidden lg:block" : "block"
            }`}
          >
            <div className="shape-leaf-flip bg-[#1C2B24] text-white p-5 space-y-4 shadow-[0_26px_60px_-28px_rgba(28,43,36,0.42)]">
              <div className="px-1 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-white">Peta Sebaran Titik Masalah</h2>
                  <p className="text-xs text-[#CDE7D8]">
                    {hoveredReportId
                      ? `Menyorot ${reports.find((r) => r.id === hoveredReportId)?.tracking_code || "laporan"}`
                      : "Klik pin untuk membuka audit laporan."}
                  </p>
                </div>
                <span className="rounded-full bg-[#F28C38] text-[#1C2B24] px-3 py-1 text-xs font-bold tabular-nums">
                  {markers.length} titik
                </span>
              </div>
              <div className="shape-chamfer overflow-hidden bg-white">
                <CivicMap markers={markers} heightClass="h-[530px]" />
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
