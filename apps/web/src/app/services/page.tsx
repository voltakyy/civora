"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BookOpen, CheckCircle2, Clock, ExternalLink, MapPin, Phone, Search, ShieldAlert } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { Button, EmptyState, SimulationBadge, SimulationBanner } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api";
import { formatDate, safeParseJsonArray } from "@/lib/format";
import { Category, PublicService } from "@/lib/types";

export default function ServicesPage() {
  const [services, setServices] = useState<PublicService[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [selected, setSelected] = useState<PublicService | null>(null);

  const loadServices = useCallback(async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (categoryId) params.set("category_id", categoryId);
    const res = await apiFetch<PublicService[]>(`/api/v1/services?${params.toString()}`);
    setServices(res.data);
  }, [search, categoryId]);

  useEffect(() => {
    apiFetch<Category[]>("/api/v1/categories?scope=service")
      .then((r) => setCategories(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadServices().catch(() => {});
  }, [loadServices]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F2]">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#167D83]">
            Module 3 · CIVORA Service
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#153B50]">
            Direktori Informasi Layanan Publik
          </h1>
          <p className="text-sm text-[#586970] max-w-2xl">
            Satu pusat informasi persyaratan administrasi, alur prosedur, jam operasional, dan kontak
            resmi dengan sumber serta tanggal validasi yang jelas.
          </p>
        </div>

        <SimulationBanner compact />

        <div className="civic-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-[#7B8B92] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari layanan (mis. KTP, Puskesmas, Bank Sampah, PJU)..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
            />
          </div>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
          >
            <option value="">Semua Kategori Layanan</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {services.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-5 h-5" />}
            title="Layanan tidak ditemukan"
            description="Coba kata kunci lain atau pilih semua kategori."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((svc) => (
              <article key={svc.id} className="civic-card civic-card-hover p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#E8F4F1] text-[#153B50] px-2.5 py-0.5 text-xs font-semibold">
                      {svc.category?.name}
                    </span>
                    {svc.validation_status === "verified" ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#27845B]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Tervalidasi
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A6212]">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Perlu Tinjau Ulang
                      </span>
                    )}
                  </div>

                  <div className="text-xs font-medium text-[#167D83]">{svc.agency_name}</div>
                  <h2 className="text-lg font-bold text-[#172D38] leading-snug">{svc.name}</h2>
                  <p className="text-sm text-[#586970] line-clamp-3">{svc.summary}</p>
                </div>

                <div className="space-y-3 pt-3 border-t border-[#E2E9E6]">
                  <div className="space-y-1 text-xs text-[#586970]">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#167D83] shrink-0" />
                      <span className="truncate">{svc.operating_hours}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#167D83] shrink-0" />
                      <span className="truncate">{svc.address_text}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <SimulationBadge isSimulated={svc.is_simulated} />
                    <Button size="sm" variant="secondary" onClick={() => setSelected(svc)}>
                      Lihat Syarat &amp; Alur
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || ""}
        subtitle={selected?.agency_name}
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div className="space-y-5 text-sm">
            <p className="text-[#586970] leading-relaxed">{selected.summary}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#F4F6F2] p-4 border border-[#E2E9E6] space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#153B50]">
                  Persyaratan Administrasi
                </h4>
                <ul className="space-y-1.5 text-xs text-[#172D38] list-disc pl-4">
                  {safeParseJsonArray(selected.requirements_json).map((req, i) => (
                    <li key={i}>{req}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-[#F4F6F2] p-4 border border-[#E2E9E6] space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#167D83]">
                  Prosedur Layanan
                </h4>
                <ol className="space-y-1.5 text-xs text-[#172D38] list-decimal pl-4">
                  {safeParseJsonArray(selected.procedures_json).map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E9E6] p-4 space-y-2 text-xs text-[#586970]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#167D83]" />
                <span>
                  <strong className="text-[#172D38]">Jam Operasional:</strong>{" "}
                  {selected.operating_hours}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#167D83]" />
                <span>
                  <strong className="text-[#172D38]">Lokasi:</strong> {selected.address_text}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#167D83]" />
                <span>
                  <strong className="text-[#172D38]">Kontak Resmi:</strong>{" "}
                  {selected.official_contact}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-[#E8F4F1] border border-[#70B7A5]/60 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-[#153B50]">Sumber &amp; Status Validasi</div>
                <div className="text-[#586970] mt-0.5">
                  {selected.source_name} · Diperbarui {formatDate(selected.last_verified_at)}
                </div>
              </div>
              {selected.external_url && (
                <a
                  href={selected.external_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#167D83] hover:underline"
                >
                  Tautan Referensi <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Footer />
    </div>
  );
}
