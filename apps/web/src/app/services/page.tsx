"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, Clock, MapPin, Phone, Search, ShieldCheck } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { CivicMap, MapMarkerPoint } from "@/components/civora/CivicMap";
import { Button, EmptyState, buttonClasses, cn } from "@/components/ui/primitives";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiFetch } from "@/lib/api";
import { formatDate, safeParseJsonArray } from "@/lib/format";
import { Category, PublicService } from "@/lib/types";

interface ServiceTicketItem {
  code: string;
  applicant: string;
  note: string;
  state: "Diajukan" | "Diproses" | "Selesai";
}

export default function ServicesPage() {
  const { user, roleMeta, can } = useAuth();
  const [services, setServices] = useState<PublicService[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [selectedService, setSelectedService] = useState<PublicService | null>(null);

  const [applicantName, setApplicantName] = useState("");
  const [applicantNik, setApplicantNik] = useState("3374101205980004");
  const [applyNote, setApplyNote] = useState("");
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const [ticketsByService, setTicketsByService] = useState<Record<string, ServiceTicketItem[]>>({});

  useEffect(() => {
    if (user?.full_name && !applicantName) {
      setApplicantName(user.full_name);
    }
  }, [user, applicantName]);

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

  const openDetail = (svc: PublicService) => {
    setSelectedService(svc);
    setBannerMsg(null);
    if (!ticketsByService[svc.id]) {
      setTicketsByService((prev) => ({
        ...prev,
        [svc.id]: [
          {
            code: "SRV-2027-0101",
            applicant: "Warga Tembalang",
            note: `Permohonan reguler ${svc.name}`,
            state: "Diproses",
          },
          {
            code: "SRV-2027-0102",
            applicant: "Warga Semarang Tengah",
            note: "Verifikasi berkas administrasi",
            state: "Selesai",
          },
        ],
      }));
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !applyNote.trim()) return;
    const list = ticketsByService[selectedService.id] || [];
    const code = `SRV-2027-0${103 + list.length}`;
    const newItem: ServiceTicketItem = {
      code,
      applicant: applicantName.trim() || "Warga Pilot",
      note: applyNote.trim(),
      state: "Diajukan",
    };
    setTicketsByService((prev) => ({
      ...prev,
      [selectedService.id]: [newItem, ...list],
    }));
    setApplyNote("");
    setBannerMsg(`Permohonan layanan ${code} berhasil diajukan ke ${selectedService.agency_name}.`);
  };

  const advanceTicket = (serviceId: string, idx: number) => {
    setTicketsByService((prev) => {
      const list = [...(prev[serviceId] || [])];
      const item = list[idx];
      if (!item || item.state === "Selesai") return prev;
      list[idx] = {
        ...item,
        state: item.state === "Diproses" ? "Selesai" : "Diproses",
      };
      setBannerMsg(`Status permohonan ${item.code} diperbarui menjadi ${list[idx].state}.`);
      return { ...prev, [serviceId]: list };
    });
  };

  const detailPoints: MapMarkerPoint[] = selectedService
    ? [
        {
          id: selectedService.id,
          title: selectedService.name,
          subtitle: selectedService.address_text,
          latitude: selectedService.latitude || selectedService.region?.center_lat || -6.9889,
          longitude: selectedService.longitude || selectedService.region?.center_lng || 110.4158,
          status: "verified",
          href: "/services",
        },
      ]
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F5F9]">
      <PublicNavbar />

      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {selectedService ? (
          /* Full Service Detail Page View (replacing modal popup) */
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <div>
                <div className="text-xs font-semibold text-[#163A70] mb-1">
                  {selectedService.agency_name}
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">{selectedService.name}</h1>
                <p className="mt-1 text-sm text-[#475467]">{selectedService.summary}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setSelectedService(null)}>
                Semua Layanan
              </Button>
            </div>

            {bannerMsg && (
              <div className="rounded-[10px] border border-[#BBF7D0] bg-[#EDF7F5] px-4 py-3 text-xs font-semibold text-[#0F6D5C]">
                {bannerMsg}
              </div>
            )}

            <section className="shape-card bg-white border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0] overflow-hidden">
              <div className="p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">Jam Layanan</div>
                <div className="text-sm font-bold text-[#0F172A] mt-1">{selectedService.operating_hours || "Senin - Jumat"}</div>
                <div className="text-xs text-[#667085]">Standar Pelayanan Publik</div>
              </div>
              <div className="p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">Lokasi / Kanal</div>
                <div className="text-sm font-bold text-[#0F172A] mt-1">{selectedService.address_text}</div>
                <div className="text-xs text-[#667085]">Kota Semarang</div>
              </div>
              <div className="p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">Kontak Resmi</div>
                <div className="text-sm font-bold text-[#0F172A] mt-1">{selectedService.official_contact || "112 Semarang"}</div>
                <div className="text-xs text-[#667085]">Sumber: {selectedService.source_name}</div>
              </div>
              <div className="p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">Terakhir Diverifikasi</div>
                <div className="text-sm font-bold text-[#0F172A] mt-1 tabular-nums">
                  {formatDate(selectedService.last_verified_at)}
                </div>
                <div className="text-xs text-[#0F6D5C] font-semibold">Tervalidasi</div>
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <section className="lg:col-span-7 shape-card bg-white border border-[#E2E8F0] p-5 space-y-5">
                <h2 className="text-base font-bold text-[#0F172A]">Persyaratan &amp; Alur Prosedur</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-[#475467]">
                  <div>
                    <h3 className="font-bold text-[#0F172A] mb-2">Persyaratan Berkas</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      {safeParseJsonArray(selectedService.requirements_json).map((rq, i) => (
                        <li key={i}>{rq}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-[#0F172A] mb-2">Langkah Pengajuan</h3>
                    <ol className="list-decimal pl-5 space-y-1">
                      {safeParseJsonArray(selectedService.procedures_json).map((st, i) => (
                        <li key={i}>{st}</li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
                    Lokasi Loket &amp; Layanan Semarang
                  </h3>
                  <div className="rounded-[14px] overflow-hidden border border-[#E2E8F0]">
                    <CivicMap
                      markers={detailPoints}
                      center={[
                        selectedService.latitude || selectedService.region?.center_lat || -6.9889,
                        selectedService.longitude || selectedService.region?.center_lng || 110.4158,
                      ]}
                      zoom={13}
                      heightClass="h-64"
                    />
                  </div>
                </div>
              </section>

              <aside className="lg:col-span-5 space-y-5">
                {can("createReport") || !user ? (
                  <section className="shape-card bg-white border border-[#E2E8F0] p-5 space-y-3.5">
                    <h2 className="text-base font-bold text-[#0F172A]">Ajukan Permohonan Layanan</h2>
                    <form onSubmit={handleApplySubmit} className="space-y-3">
                      <div className="space-y-1">
                        <label htmlFor="srv-name" className="text-xs font-bold text-[#0F172A]">Nama Pemohon</label>
                        <input
                          id="srv-name"
                          type="text"
                          required
                          minLength={3}
                          value={applicantName}
                          onChange={(e) => setApplicantName(e.target.value)}
                          placeholder="Nama lengkap pemohon"
                          className="shape-input-studio w-full h-10 px-3 border border-[#CBD5E1] bg-white text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="srv-nik" className="text-xs font-bold text-[#0F172A]">NIK / Nomor Registrasi</label>
                        <input
                          id="srv-nik"
                          type="text"
                          required
                          minLength={8}
                          value={applicantNik}
                          onChange={(e) => setApplicantNik(e.target.value)}
                          className="shape-input-studio w-full h-10 px-3 border border-[#CBD5E1] bg-white text-sm tabular-nums"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="srv-note" className="text-xs font-bold text-[#0F172A]">Keperluan Pengajuan</label>
                        <textarea
                          id="srv-note"
                          required
                          minLength={8}
                          rows={3}
                          value={applyNote}
                          onChange={(e) => setApplyNote(e.target.value)}
                          placeholder="Jelaskan dokumen atau jadwal layanan yang diajukan..."
                          className="shape-input-studio w-full p-3 border border-[#CBD5E1] bg-white text-sm"
                        />
                      </div>
                      <Button type="submit" variant="primary" className="w-full">
                        Kirim Permohonan Layanan
                      </Button>
                    </form>
                  </section>
                ) : (
                  <section className="shape-card bg-white border border-[#E2E8F0] p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-bold text-[#0F172A]">Verifikasi Antrean Loket</h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3FA] text-[#163A70] text-xs font-semibold">
                        {roleMeta.title}
                      </span>
                    </div>
                    <p className="text-xs text-[#475467]">
                      Gunakan tombol <strong>Proses Permohonan / Tandai Selesai</strong> di bawah untuk memperbarui antrean warga.
                    </p>
                  </section>
                )}

                <section className="shape-card bg-white border border-[#E2E8F0] p-5 space-y-3">
                  <h2 className="text-sm font-bold text-[#0F172A]">
                    Antrean &amp; Status Permohonan ({(ticketsByService[selectedService.id] || []).length})
                  </h2>
                  <div className="space-y-2.5">
                    {(ticketsByService[selectedService.id] || []).map((tk, idx) => (
                      <div key={tk.code} className="rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded-[6px] bg-[#EDF7F5] border border-[#B7E4DC] text-[#0F5C55] text-[11px] font-semibold">
                            {tk.code}
                          </span>
                          <span
                            className={cn(
                              "px-2.5 py-0.5 rounded-full text-[11px] font-semibold",
                              tk.state === "Selesai" ? "bg-[#EDF7F5] text-[#0F6D5C]" : "bg-[#EEF3FA] text-[#163A70]"
                            )}
                          >
                            {tk.state}
                          </span>
                        </div>
                        <div className="text-xs text-[#475467]">
                          <strong>{tk.applicant}</strong> &middot; {tk.note}
                        </div>
                        {can("verifyReportStatus") && tk.state !== "Selesai" && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="min-h-8 text-xs"
                            onClick={() => advanceTicket(selectedService.id, idx)}
                          >
                            {tk.state === "Diproses" ? "Tandai Selesai" : "Proses Permohonan"}
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </aside>
            </div>
          </div>
        ) : (
          /* Services Directory Grid */
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
                  Direktori Informasi Layanan Publik
                </h1>
                <p className="mt-1 text-sm text-[#475467]">
                  Cari syarat, prosedur, jam layanan, dan ajukan permohonan layanan resmi Kota Semarang.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-medium text-[#475467]">
                {services.length} Layanan Tervalidasi
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative sm:col-span-2">
                <Search className="w-4 h-4 text-[#667085] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Cari layanan publik"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari layanan (KTP, Puskesmas, Bank Sampah, PJU)..."
                  className="w-full h-10 pl-10 pr-4 rounded-full border border-[#E2E8F0] bg-white text-sm text-[#0F172A]"
                />
              </div>
              <select
                aria-label="Filter kategori layanan"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="shape-input-studio h-10 px-3.5 border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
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
                title="Layanan tidak ditemukan"
                description="Ubah kata kunci pencarian atau pilih kategori lain."
                action={
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearch("");
                      setCategoryId("");
                    }}
                  >
                    Reset Pencarian
                  </Button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {services.map((svc, idx) => (
                  <article
                    key={svc.id}
                    className="shape-card bg-white border border-[#E2E8F0] p-5 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md transition-shadow"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="w-10 h-10 rounded-full bg-[#EEF3FA] text-[#163A70] grid place-items-center">
                          <BookOpen className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span className="px-2.5 py-0.5 rounded-[6px] bg-[#EDF7F5] border border-[#B7E4DC] text-[#0F5C55] text-xs font-semibold tabular-nums">
                          SVC-0{idx + 1}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-[#163A70]">{svc.agency_name}</div>
                      <h2 className="text-base font-bold text-[#0F172A]">{svc.name}</h2>
                      <p className="text-xs sm:text-sm text-[#475467] leading-relaxed">{svc.summary}</p>
                    </div>

                    <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                      <span className="text-xs text-[#667085] flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {svc.operating_hours || "Senin - Jumat"}
                      </span>
                      <Button variant="primary" size="sm" onClick={() => openDetail(svc)}>
                        Akses Layanan
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
