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
        className="flex-1 civic-page-mount max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6"
      >
        <StudioSectionHead
          label="Kota Semarang · Direktori Layanan Publik Terverifikasi"
          meta={`${services.length} Layanan`}
        />

        <div className="space-y-1.5 max-w-xl">
          <MaskedHeadline
            immediate
            text="Direktori Informasi Layanan Publik"
            as="h1"
            className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-[-0.03em] text-[#1C2B24] leading-[1.08]"
          />
          <p className="text-xs sm:text-sm text-[#43544B]">
            Cari syarat, prosedur singkat, jam layanan, dan kontak instansi resmi Semarang.
          </p>
        </div>

        {/* Unboxed Filter Strip */}
        <div className="py-3.5 border-y border-[#DCE4DB] grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-[#55685E] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              aria-label="Cari layanan publik"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari layanan (KTP, Puskesmas, Bank Sampah, PJU)..."
              className="shape-input-studio w-full h-11 pl-10 pr-4 border border-[#6D8276]/45 bg-white text-sm text-[#1C2B24]"
            />
          </div>
          <select
            aria-label="Filter kategori layanan"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="shape-input-studio h-11 px-4 border border-[#6D8276]/45 bg-white text-sm text-[#1C2B24]"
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
                  className="civic-ruled-row py-4 px-3 sm:px-4 transition-all"
                >
                  <RevealStage variant="slide-up" delayMs={idx * 45}>
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                      <div className="lg:col-span-7 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="shape-dossier-tag bg-[#1C2B24] text-[#CDE7D8] pl-2.5 py-0.5 text-xs font-bold tabular-nums">
                            0{idx + 1}
                          </span>
                          <span className="shape-badge-leaf bg-[#CDE7D8] text-[#1C2B24] px-3 py-0.5 text-xs font-bold">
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
                          <h2 className="text-lg sm:text-xl font-extrabold text-[#1C2B24] group-hover:text-[#1F6F54] transition-colors">
                            {svc.name}
                          </h2>
                        </button>
                        <p className="text-xs sm:text-sm text-[#43544B] line-clamp-1">{svc.summary}</p>
                      </div>

                      <div className="lg:col-span-5 flex flex-col lg:items-end gap-2.5">
                        <div className="flex flex-wrap lg:justify-end gap-x-4 gap-y-1 text-xs text-[#55685E]">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#1F6F54]" aria-hidden="true" />
                            {svc.operating_hours}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#1F6F54]" aria-hidden="true" />
                            {svc.address_text}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isOpen ? null : svc.id)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#1F6F54] hover:underline px-1 py-1.5"
                          >
                            <span>{isOpen ? "Tutup Syarat" : "Bentangkan Syarat"}</span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform duration-300 ${
                                isOpen ? "rotate-180" : ""
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelected(svc)}
                          >
                            Detail &amp; Kontak
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Crisp Hairline Inline Accordion Shelf (Zero nested boxes!) */}
                    <div className="shape-accord-panel" data-open={isOpen ? "true" : "false"}>
                      <div className="shape-accord-inner">
                        <div className="mt-4 pt-4 border-t border-dashed border-[#6D8276]/40 grid grid-cols-1 md:grid-cols-12 gap-5 bg-white/70 px-4 py-4 shape-leaf">
                          <div className="md:col-span-5 space-y-1.5">
                            <div className="text-xs font-extrabold uppercase tracking-wider text-[#1C2B24]">
                              Persyaratan
                            </div>
                            <ul className="space-y-1 text-xs text-[#43544B] list-disc pl-4">
                              {reqs.map((req, i) => (
                                <li key={i}>{req}</li>
                              ))}
                            </ul>
                          </div>
                          <div className="md:col-span-5 md:border-l md:border-[#DCE4DB] md:pl-5 space-y-1.5">
                            <div className="text-xs font-extrabold uppercase tracking-wider text-[#1F6F54]">
                              Prosedur Cepat
                            </div>
                            <ol className="space-y-1 text-xs text-[#1C2B24] list-decimal pl-4">
                              {steps.map((step, i) => (
                                <li key={i}>{step}</li>
                              ))}
                            </ol>
                          </div>
                          <div className="md:col-span-2 md:border-l md:border-[#DCE4DB] md:pl-4 flex flex-col justify-between text-xs gap-2">
                            <div>
                              <div className="text-[10px] uppercase tracking-wider text-[#1F6F54] font-bold">
                                Tervalidasi
                              </div>
                              <div className="mt-0.5 font-semibold text-[#1C2B24] tabular-nums">
                                {formatDate(svc.last_verified_at)}
                              </div>
                            </div>
                            <div className="text-[11px] text-[#55685E] truncate">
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
