"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  FileCheck2,
  HeartPulse,
  MapPin,
  Phone,
  PhoneCall,
  Recycle,
  Search,
  ShieldCheck,
  Trees,
} from "lucide-react";
import { WorkspaceOrPublicShell } from "@/components/civora/WorkspaceOrPublicShell";
import { CivicMap, MapMarkerPoint } from "@/components/civora/CivicMap";
import { Button, EmptyState, buttonClasses, cn } from "@/components/ui/primitives";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiFetch, withBasePath } from "@/lib/api";
import { formatDate, safeParseJsonArray } from "@/lib/format";
import { Category, PublicService } from "@/lib/types";

interface ServiceVisualMeta {
  image: string;
  alt: string;
  accentBg: string;
  accentText: string;
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

function getServiceVisual(svc: PublicService): ServiceVisualMeta {
  const id = svc.id;
  if (id === "svc-1") {
    return {
      image: "/images/svc-ikd.jpg",
      alt: "Ilustrasi aktivasi Identitas Kependudukan Digital Semarang",
      accentBg: "bg-[#EEF3FA]",
      accentText: "text-[#163A70]",
      Icon: CreditCard,
    };
  }
  if (id === "svc-2") {
    return {
      image: "/images/svc-waste.jpg",
      alt: "Ilustrasi layanan Bank Sampah dan penimbangan warga Semarang",
      accentBg: "bg-[#EDF7F5]",
      accentText: "text-[#0F6D5C]",
      Icon: Recycle,
    };
  }
  if (id === "svc-3") {
    return {
      image: "/images/svc-health.jpg",
      alt: "Ilustrasi Posyandu dan konsultasi sanitasi lingkungan",
      accentBg: "bg-[#F0F6FF]",
      accentText: "text-[#163A70]",
      Icon: HeartPulse,
    };
  }
  if (id === "svc-4") {
    return {
      image: "/images/report-pju.jpg",
      alt: "Dokumentasi layanan tanggap darurat PJU dan call center 112",
      accentBg: "bg-[#FEF2F2]",
      accentText: "text-[#B42318]",
      Icon: PhoneCall,
    };
  }
  if (id === "svc-5") {
    return {
      image: "/images/svc-ikd.jpg",
      alt: "Ilustrasi sinkronisasi Kartu Keluarga dan surat pindah online",
      accentBg: "bg-[#EEF3FA]",
      accentText: "text-[#163A70]",
      Icon: FileCheck2,
    };
  }
  if (id === "svc-6") {
    return {
      image: "/images/prop-green.jpg",
      alt: "Suasana ruang terbuka hijau dan taman lingkungan Semarang",
      accentBg: "bg-[#EDF7F5]",
      accentText: "text-[#0F6D5C]",
      Icon: Trees,
    };
  }
  return {
    image: "/images/svc-hero.jpg",
    alt: `Ilustrasi layanan ${svc.name}`,
    accentBg: "bg-[#EEF3FA]",
    accentText: "text-[#163A70]",
    Icon: BookOpen,
  };
}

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

  const directoryPoints: MapMarkerPoint[] = services.map((svc) => ({
    id: svc.id,
    title: svc.name,
    subtitle: `${svc.address_text} · ${svc.operating_hours || "Senin - Jumat"}`,
    latitude: svc.latitude || svc.region?.center_lat || -6.9889,
    longitude: svc.longitude || svc.region?.center_lng || 110.4158,
    status: "verified",
    href: "/services",
  }));

  const selectedVisual = selectedService ? getServiceVisual(selectedService) : null;

  return (
    <WorkspaceOrPublicShell
      title={selectedService ? selectedService.name : "Direktori Informasi Layanan Publik"}
      subtitle={
        selectedService
          ? selectedService.agency_name
          : "Syarat berkas, prosedur, lokasi loket Semarang, dan pengajuan layanan warga."
      }
    >
        {selectedService && selectedVisual ? (
          /* Full Service Detail Page View (replacing modal popup) */
          <div className="space-y-5">
            <div className="shape-card bg-white border border-[#E2E8F0] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-[6px] bg-[#EDF7F5] border border-[#B7E4DC] text-[#0F5C55] text-xs font-semibold">
                    Layanan Tervalidasi
                  </span>
                  <span className="text-xs font-semibold text-[#163A70]">{selectedService.agency_name}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">{selectedService.name}</h1>
                <p className="text-sm text-[#475467] max-w-2xl">{selectedService.summary}</p>
                <div className="pt-1">
                  <Button variant="outline" size="sm" onClick={() => setSelectedService(null)}>
                    Kembali ke Semua Layanan
                  </Button>
                </div>
              </div>
              <div className="w-full lg:w-64 h-36 rounded-[14px] overflow-hidden border border-[#E2E8F0] bg-[#EEF3FA] shrink-0">
                <img
                  src={withBasePath(selectedVisual.image)}
                  alt={selectedVisual.alt}
                  className="w-full h-full object-cover"
                />
              </div>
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
          <div className="space-y-6">
            {/* Editorial Civic Hero Banner with Custom Illustration */}
            <section className="shape-card bg-white border border-[#E2E8F0] overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF3FA] text-[#163A70] text-xs font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Portal Layanan Tervalidasi Pemerintah Kota Semarang</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight text-[#0F172A] leading-tight">
                    Direktori Informasi Layanan Publik
                  </h1>
                  <p className="text-sm sm:text-[15px] text-[#475467] max-w-2xl leading-relaxed">
                    Temukan syarat berkas, alur prosedur, lokasi loket terdekat di Semarang, dan ajukan permohonan layanan warga tanpa antre panjang.
                  </p>
                  <div className="grid grid-cols-3 gap-3 pt-1 max-w-lg">
                    <div className="rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2.5">
                      <div className="text-lg font-bold text-[#0F172A] tabular-nums">{services.length}</div>
                      <div className="text-[11px] font-medium text-[#667085]">Layanan Aktif</div>
                    </div>
                    <div className="rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2.5">
                      <div className="text-lg font-bold text-[#0F6D5C] tabular-nums">100%</div>
                      <div className="text-[11px] font-medium text-[#667085]">Syarat Transparan</div>
                    </div>
                    <div className="rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2.5">
                      <div className="text-lg font-bold text-[#163A70] tabular-nums">112</div>
                      <div className="text-[11px] font-medium text-[#667085]">Siaga Darurat</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <a href="#peta-layanan" className={buttonClasses({ variant: "primary", size: "sm" })}>
                      Lihat Sebaran Loket Semarang
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                    <Link href="/issues" className={buttonClasses({ variant: "outline", size: "sm" })}>
                      Pantau Peta Laporan
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5 h-56 sm:h-64 lg:h-full min-h-[260px] bg-[#EEF3FA] border-t lg:border-t-0 lg:border-l border-[#E2E8F0] relative overflow-hidden">
                  <img
                    src={withBasePath("/images/svc-hero.jpg")}
                    alt="Ilustrasi warga mengakses layanan publik digital Pemerintah Kota Semarang"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </section>

            {/* Quick Category Pills + Search Bar */}
            <section className="space-y-3" aria-label="Pencarian dan filter layanan">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCategoryId("")}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors",
                    categoryId === ""
                      ? "bg-[#163A70] text-white border-[#163A70]"
                      : "bg-white text-[#475467] border-[#E2E8F0] hover:border-[#CBD5E1] hover:text-[#0F172A]"
                  )}
                >
                  Semua Kategori
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategoryId(c.id)}
                    className={cn(
                      "px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors",
                      categoryId === c.id
                        ? "bg-[#163A70] text-white border-[#163A70]"
                        : "bg-white text-[#475467] border-[#E2E8F0] hover:border-[#CBD5E1] hover:text-[#0F172A]"
                    )}
                  >
                    {c.name}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="relative sm:col-span-2">
                  <Search className="w-4 h-4 text-[#667085] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    type="search"
                    aria-label="Cari layanan publik"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari layanan (IKD, Kartu Keluarga, Bank Sampah, Posyandu, 112)..."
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
            </section>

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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {services.map((svc, idx) => {
                  const visual = getServiceVisual(svc);
                  const DomainIcon = visual.Icon;
                  return (
                    <article
                      key={svc.id}
                      className="shape-card bg-white border border-[#E2E8F0] overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow"
                    >
                      <div>
                        <div className={cn("relative h-40 w-full overflow-hidden border-b border-[#E2E8F0]", visual.accentBg)}>
                          <img
                            src={withBasePath(visual.image)}
                            alt={visual.alt}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-3 left-3 flex items-center gap-2">
                            <span
                              className={cn(
                                "w-8 h-8 rounded-full bg-white/95 border border-[#E2E8F0] grid place-items-center shadow-xs",
                                visual.accentText
                              )}
                            >
                              <DomainIcon className="w-4 h-4" aria-hidden={true} />
                            </span>
                          </div>
                          <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-[6px] bg-white/95 border border-[#B7E4DC] text-[#0F5C55] text-[11px] font-semibold tabular-nums shadow-xs">
                            SVC-0{idx + 1}
                          </span>
                        </div>

                        <div className="p-5 space-y-2">
                          <div className="text-xs font-semibold text-[#163A70]">{svc.agency_name}</div>
                          <h2 className="text-base font-bold text-[#0F172A] leading-snug">{svc.name}</h2>
                          <p className="text-xs sm:text-sm text-[#475467] leading-relaxed">{svc.summary}</p>
                          <div className="pt-1 flex items-center gap-1.5 text-xs text-[#667085]">
                            <MapPin className="w-3.5 h-3.5 shrink-0 text-[#163A70]" aria-hidden="true" />
                            <span className="truncate">{svc.address_text}</span>
                          </div>
                        </div>
                      </div>

                      <div className="px-5 py-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                        <span className="text-xs text-[#667085] flex items-center gap-1.5 min-w-0">
                          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{svc.operating_hours || "Senin - Jumat"}</span>
                        </span>
                        <Button variant="primary" size="sm" className="shrink-0" onClick={() => openDetail(svc)}>
                          Akses Layanan
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Semarang Service Counters Map */}
            {services.length > 0 && (
              <section id="peta-layanan" className="shape-card bg-white border border-[#E2E8F0] p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#0F172A] flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
                      Peta Sebaran Loket &amp; Pos Layanan Semarang
                    </h2>
                    <p className="text-xs sm:text-sm text-[#475467]">
                      Cek lokasi kantor kecamatan, Mal Pelayanan Publik, posyandu, dan posko 112 sebelum berkunjung.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#EEF3FA] text-[#163A70] text-xs font-semibold">
                    {services.length} Titik Layanan Terpetakan
                  </span>
                </div>
                <div className="rounded-[14px] overflow-hidden border border-[#E2E8F0]">
                  <CivicMap
                    markers={directoryPoints}
                    center={[-7.015, 110.435]}
                    zoom={12}
                    heightClass="h-72 sm:h-80"
                  />
                </div>
              </section>
            )}
          </div>
        )}
    </WorkspaceOrPublicShell>
  );
}
