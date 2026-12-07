"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  Search,
  ShieldAlert,
} from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import {
  Button,
  EmptyState,
  SimulationBadge,
  SimulationBanner,
  StudioSectionHead,
} from "@/components/ui/primitives";
import { MaskedHeadline, RevealStage } from "@/components/ui/motion";
import { Modal } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api";
import { formatDate, safeParseJsonArray } from "@/lib/format";
import { Category, PublicService } from "@/lib/types";

export default function ServicesPage() {
  const [services, setServices] = useState<PublicService[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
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
    <div className="min-h-screen flex flex-col bg-[#FAF8F3]">
      <PublicNavbar />

      <main
        id="main-content"
        className="flex-1 civic-page-mount max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8"
      >
        <StudioSectionHead
          index="M3"
          label="CIVORA Service · Direktori Tervalidasi"
          meta={`${services.length} Layanan Terdaftar`}
        />

        <div className="space-y-2.5 max-w-2xl">
          <MaskedHeadline
            immediate
            text="Direktori Informasi Layanan Publik"
            as="h1"
            className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#1C2B24] leading-[1.08]"
          />
          <p className="text-sm sm:text-base text-[#43544B] leading-relaxed">
            Indeks terkurasi berisi syarat administrasi, alur langkah demi langkah, dan stempel
            tanggal verifikasi. Klik baris layanan mana saja untuk membentangkan syarat langsung di
            halaman ini.
          </p>
        </div>

        <SimulationBanner compact />

        {/* Unboxed Filter Strip */}
        <div className="py-4 border-y border-[#DCE4DB] grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-[#55685E] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              aria-label="Cari layanan publik"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari layanan (mis. KTP, Puskesmas, Bank Sampah, PJU)..."
              className="w-full h-11 pl-10 pr-4 rounded-full border border-[#6D8276]/45 bg-white text-sm text-[#1C2B24]"
            />
          </div>
          <select
            aria-label="Filter kategori layanan"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-11 px-4 rounded-full border border-[#6D8276]/45 bg-white text-sm text-[#1C2B24]"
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
            icon={<BookOpen className="w-5 h-5" aria-hidden="true" />}
            title="Layanan tidak ditemukan"
            description="Coba kata kunci lain atau pilih semua kategori."
          />
        ) : (
          /* Unboxed Interactive Expanding Ledger Directory */
          <ul className="border-t border-[#DCE4DB] divide-y divide-[#DCE4DB]">
            {services.map((svc, idx) => {
              const isOpen = expandedId === svc.id;
              const reqs = safeParseJsonArray(svc.requirements_json);
              const steps = safeParseJsonArray(svc.procedures_json);
              return (
                <li
                  key={svc.id}
                  data-active={isOpen ? "true" : "false"}
                  className="civic-ruled-row py-6 px-3 sm:px-5 transition-all"
                >
                  <RevealStage variant="slide-up" delayMs={idx * 55}>
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                      <div className="lg:col-span-7 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="shape-diagonal-tab bg-[#1C2B24] text-[#F28C38] px-3 py-0.5 text-xs font-bold tabular-nums">
                            0{idx + 1}
                          </span>
                          <span className="rounded-full bg-[#CDE7D8] text-[#1C2B24] px-3 py-0.5 text-xs font-bold">
                            {svc.category?.name || "Layanan"}
                          </span>
                          {svc.validation_status === "verified" ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1F6F54]">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Tervalidasi
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#9A4F0C]">
                              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                              Perlu Tinjau
                            </span>
                          )}
                          <SimulationBadge isSimulated={svc.is_simulated} />
                        </div>

                        <div className="text-xs font-semibold text-[#1F6F54]">{svc.agency_name}</div>
                        <button
                          type="button"
                          onClick={() => setExpandedId(isOpen ? null : svc.id)}
                          aria-expanded={isOpen}
                          className="text-left block group"
                        >
                          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1C2B24] group-hover:text-[#1F6F54] transition-colors">
                            {svc.name}
                          </h2>
                        </button>
                        <p className="text-sm text-[#43544B] leading-relaxed">{svc.summary}</p>
                      </div>

                      <div className="lg:col-span-5 flex flex-col lg:items-end gap-3">
                        <div className="flex flex-wrap lg:justify-end gap-x-4 gap-y-1 text-xs text-[#55685E]">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#1F6F54]" aria-hidden="true" />
                            {svc.operating_hours}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#F28C38]" aria-hidden="true" />
                            {svc.address_text}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant={isOpen ? "secondary" : "outline"}
                            onClick={() => setExpandedId(isOpen ? null : svc.id)}
                            className="rounded-full"
                          >
                            <span>{isOpen ? "Tutup Syarat" : "Bentangkan Syarat"}</span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform duration-300 ${
                                isOpen ? "rotate-180" : ""
                              }`}
                              aria-hidden="true"
                            />
                          </Button>
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => setSelected(svc)}
                            className="rounded-full"
                          >
                            Lihat Detail &amp; Kontak
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Smooth Expanding Inline Accordion Shelf */}
                    <div className="shape-accord-panel" data-open={isOpen ? "true" : "false"}>
                      <div className="shape-accord-inner">
                        <div className="mt-5 pt-5 border-t border-dashed border-[#6D8276]/35 grid grid-cols-1 md:grid-cols-12 gap-6">
                          <div className="md:col-span-5 shape-leaf bg-[#FFFFFF] border border-[#DCE4DB] p-5 space-y-2">
                            <div className="text-xs font-extrabold uppercase tracking-wider text-[#1C2B24]">
                              Persyaratan Administrasi
                            </div>
                            <ul className="space-y-1.5 text-xs text-[#43544B] list-disc pl-4">
                              {reqs.map((req, i) => (
                                <li key={i}>{req}</li>
                              ))}
                            </ul>
                          </div>
                          <div className="md:col-span-5 shape-leaf-flip bg-[#E9F5EE] border border-[#1F6F54]/20 p-5 space-y-2">
                            <div className="text-xs font-extrabold uppercase tracking-wider text-[#1F6F54]">
                              Alur Prosedur
                            </div>
                            <ol className="space-y-1.5 text-xs text-[#1C2B24] list-decimal pl-4">
                              {steps.map((step, i) => (
                                <li key={i}>{step}</li>
                              ))}
                            </ol>
                          </div>
                          <div className="md:col-span-2 flex flex-col justify-between bg-[#1C2B24] text-white shape-chamfer p-4 text-xs">
                            <div>
                              <div className="text-[10px] uppercase tracking-wider text-[#F28C38] font-bold">
                                Terverifikasi
                              </div>
                              <div className="mt-1 font-semibold text-[#CDE7D8] tabular-nums">
                                {formatDate(svc.last_verified_at)}
                              </div>
                            </div>
                            <div className="pt-3 text-[11px] text-[#D8E6DD] truncate">
                              {svc.official_contact}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </RevealStage>
                </li>
              );
            })}
          </ul>
        )}
      </main>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || "Detail Layanan"}
        subtitle={selected?.agency_name}
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div className="space-y-5 text-sm">
            <p className="text-[#43544B] leading-relaxed">{selected.summary}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="shape-leaf bg-[#FAF8F3] p-4 border border-[#DCE4DB] space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C2B24]">
                  Persyaratan Administrasi
                </h3>
                <ul className="space-y-1.5 text-xs text-[#1C2B24] list-disc pl-4">
                  {safeParseJsonArray(selected.requirements_json).map((req, i) => (
                    <li key={i}>{req}</li>
                  ))}
                </ul>
              </div>
              <div className="shape-leaf-flip bg-[#E9F5EE] p-4 border border-[#1F6F54]/20 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1F6F54]">
                  Prosedur Layanan
                </h3>
                <ol className="space-y-1.5 text-xs text-[#1C2B24] list-decimal pl-4">
                  {safeParseJsonArray(selected.procedures_json).map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCE4DB] p-4 space-y-2 text-xs text-[#43544B]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#1F6F54]" aria-hidden="true" />
                <span>
                  <strong className="text-[#1C2B24]">Jam Operasional:</strong>{" "}
                  {selected.operating_hours}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#F28C38]" aria-hidden="true" />
                <span>
                  <strong className="text-[#1C2B24]">Lokasi:</strong> {selected.address_text}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#1F6F54]" aria-hidden="true" />
                <span>
                  <strong className="text-[#1C2B24]">Kontak Resmi:</strong>{" "}
                  {selected.official_contact}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#E9F5EE] border border-[#1F6F54]/30 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-[#1C2B24]">Sumber &amp; Status Validasi</div>
                <div className="text-[#43544B] mt-0.5 tabular-nums">
                  {selected.source_name} · Diperbarui {formatDate(selected.last_verified_at)}
                </div>
              </div>
              {selected.external_url && (
                <a
                  href={selected.external_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#1F6F54] hover:underline"
                >
                  Tautan Referensi <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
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
