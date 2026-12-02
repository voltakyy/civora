"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, List, Map as MapIcon, MapPin, PlusCircle, Search, ThumbsUp } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { CivicMap, MapMarkerPoint } from "@/components/civora/CivicMap";
import {
  ActionabilityBadge,
  Button,
  EmptyState,
  SimulationBadge,
  SimulationBanner,
  StatusBadge,
  UrgencyBadge,
} from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Category, Region, Report } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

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
      // ignore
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

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F2]">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#167D83]">
              Module 1 · CIVORA Report
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#153B50]">
              Peta &amp; Daftar Permasalahan Publik
            </h1>
            <p className="text-sm text-[#586970] max-w-2xl">
              Pantau setiap laporan warga secara terbuka, beri dukungan konfirmasi di lapangan, dan
              ikuti progres hingga tuntas.
            </p>
          </div>
          <Link href="/dashboard/reports/new" className="shrink-0">
            <Button variant="primary">
              <PlusCircle className="w-4 h-4" />
              Buat Laporan Baru
            </Button>
          </Link>
        </div>

        <SimulationBanner compact />

        {/* Filter Bar */}
        <div className="civic-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[#7B8B92] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul, kode CVR-2027, atau alamat..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#E2E9E6] bg-white text-sm text-[#172D38] focus:outline-2 focus:outline-[#167D83]"
            />
          </div>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm text-[#172D38]"
          >
            <option value="">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={regionId}
            onChange={(e) => setRegionId(e.target.value)}
            className="h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm text-[#172D38]"
          >
            <option value="">Semua Wilayah</option>
            {regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm text-[#172D38]"
          >
            <option value="">Semua Status</option>
            <option value="submitted">Dikirim</option>
            <option value="under_review">Sedang Ditinjau</option>
            <option value="verified">Terverifikasi</option>
            <option value="forwarded_to_authority">Diteruskan ke Instansi</option>
            <option value="in_progress">Dalam Penanganan</option>
            <option value="resolved">Selesai</option>
          </select>
        </div>

        {/* Mobile View Switcher */}
        <div className="flex lg:hidden gap-2">
          <Button
            variant={mobileView === "list" ? "secondary" : "outline"}
            size="sm"
            className="flex-1"
            onClick={() => setMobileView("list")}
          >
            <List className="w-4 h-4" />
            Daftar ({reports.length})
          </Button>
          <Button
            variant={mobileView === "map" ? "secondary" : "outline"}
            size="sm"
            className="flex-1"
            onClick={() => setMobileView("map")}
          >
            <MapIcon className="w-4 h-4" />
            Peta Sebaran
          </Button>
        </div>

        {/* Split Feed + Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className={`lg:col-span-7 space-y-4 ${
              mobileView === "map" ? "hidden lg:block" : "block"
            }`}
          >
            {loading ? (
              <div className="civic-card p-8 text-center text-sm text-[#586970]">
                Memuat laporan publik...
              </div>
            ) : reports.length === 0 ? (
              <EmptyState
                title="Tidak ada laporan sesuai filter"
                description="Coba ubah filter pencarian atau jadilah yang pertama melaporkan isu di lokasi ini."
              />
            ) : (
              reports.map((rep) => (
                <article key={rep.id} className="civic-card civic-card-hover p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#167D83] tabular-nums">
                        {rep.tracking_code}
                      </span>
                      <StatusBadge status={rep.status} />
                      <ActionabilityBadge actionability={rep.actionability} />
                      <SimulationBadge isSimulated={rep.is_simulated} />
                    </div>
                    <UrgencyBadge urgency={rep.urgency} />
                  </div>

                  <Link href={`/issues/${rep.id}`} className="block group">
                    <h2 className="text-lg font-bold text-[#172D38] group-hover:text-[#167D83] transition-colors">
                      {rep.title}
                    </h2>
                    <p className="text-sm text-[#586970] mt-1 line-clamp-2 leading-relaxed">
                      {rep.description}
                    </p>
                  </Link>

                  {rep.media && rep.media.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto pt-1">
                      {rep.media.slice(0, 3).map((m) => (
                        <img
                          key={m.id}
                          src={m.file_url}
                          alt={m.caption || rep.title}
                          className="w-28 h-20 rounded-lg object-cover border border-[#E2E9E6] shrink-0"
                        />
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2E9E6] text-xs text-[#586970]">
                    <div className="flex flex-wrap items-center gap-3 min-w-0">
                      <span className="inline-flex items-center gap-1 truncate max-w-[260px]">
                        <MapPin className="w-3.5 h-3.5 text-[#167D83] shrink-0" />
                        {rep.address_text}
                      </span>
                      <span className="tabular-nums">{formatDate(rep.created_at)}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleSupport(rep.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-semibold tabular-nums transition-colors cursor-pointer ${
                          rep.user_supported
                            ? "bg-[#E8F4F1] border-[#167D83] text-[#153B50]"
                            : "bg-white border-[#E2E9E6] text-[#586970] hover:border-[#167D83]"
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        {rep.support_count}
                      </button>
                      <Link href={`/issues/${rep.id}`}>
                        <Button variant="ghost" size="sm">
                          Detail <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>

          <div
            className={`lg:col-span-5 lg:sticky lg:top-20 ${
              mobileView === "list" ? "hidden lg:block" : "block"
            }`}
          >
            <div className="civic-card p-3 space-y-2.5">
              <div className="px-1 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#172D38]">Peta Sebaran Titik Laporan</h3>
                <span className="text-xs text-[#586970] tabular-nums">{markers.length} titik</span>
              </div>
              <CivicMap markers={markers} heightClass="h-[520px]" />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
