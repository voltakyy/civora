"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Megaphone, MapPin, ShieldCheck } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { buttonClasses } from "@/components/ui/primitives";
import { apiFetch, withBasePath } from "@/lib/api";
import { AnalyticsOverview } from "@/lib/types";

export default function HomePage() {
  const [stats, setStats] = useState<AnalyticsOverview | null>(null);

  useEffect(() => {
    apiFetch<AnalyticsOverview>("/api/v1/analytics/overview")
      .then((res) => setStats(res.data))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F5F9]">
      <PublicNavbar />

      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="bg-white border-b border-[#E2E8F0] py-10 sm:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <h1 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-bold tracking-tight text-[#0F172A] leading-tight">
                Layanan Publik, Peta Laporan Wilayah, dan Musyawarah Warga Semarang dalam Satu Portal
              </h1>
              <p className="text-sm sm:text-base text-[#475467] leading-relaxed max-w-xl">
                CIVORA menghubungkan warga, komunitas lapangan, dan dinas teknis Kota Semarang untuk
                pengajuan layanan digital, pelaporan geospasial terverifikasi, serta pemantauan
                dampak secara terbuka.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <Link
                  href="/login"
                  className={buttonClasses({ variant: "primary", size: "md", className: "px-5" })}
                >
                  Masuk ke Portal
                </Link>
                <Link
                  href="/issues"
                  className={buttonClasses({ variant: "outline", size: "md", className: "px-5" })}
                >
                  Jelajahi Peta Semarang
                </Link>
              </div>
              <div className="pt-4 mt-2 border-t border-[#E2E8F0] grid grid-cols-3 gap-3">
                <div>
                  <div className="text-lg sm:text-xl font-bold text-[#163A70] tabular-nums">
                    {stats ? stats.kpis.total_reports : 8} Titik
                  </div>
                  <div className="text-xs text-[#667085]">Laporan Terpetakan</div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-bold text-[#163A70] tabular-nums">
                    {stats ? `${stats.kpis.resolution_rate_percent}%` : "25%"}
                  </div>
                  <div className="text-xs text-[#667085]">Rasio Penyelesaian</div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-bold text-[#163A70] tabular-nums">
                    {stats ? `${stats.kpis.total_volunteer_hours}j` : "138.5j"}
                  </div>
                  <div className="text-xs text-[#667085]">Jam Aksi Relawan</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="shape-card overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] shadow-sm">
                <img
                  src={withBasePath("/images/prop-mobility.jpg")}
                  alt="Koridor trotoar dan jalur sepeda modern di Kota Semarang"
                  className="w-full aspect-[16/10] object-cover block"
                />
                <div className="px-4 py-3 bg-white border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#475467]">
                  <span>Koridor Simpang Lima - Pandanaran &middot; Pemantauan Real-Time</span>
                  <span className="px-2.5 py-0.5 rounded-[6px] bg-[#EDF7F5] border border-[#B7E4DC] text-[#0F5C55] font-semibold">
                    Pilot 2027
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Pillars */}
        <section className="py-10 sm:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                  Tiga Pilar Utama Ruang Kerja Publik
                </h2>
                <p className="mt-1 text-sm text-[#475467]">
                  Seluruh kanal terintegrasi dengan data lapangan, lokasi GPS akurat, dan riwayat status resmi.
                </p>
              </div>
              <Link href="/dashboard" className={buttonClasses({ variant: "outline", size: "sm" })}>
                Lihat Semua Modul
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <article className="shape-card bg-white border border-[#E2E8F0] p-5 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md transition-shadow">
                <div className="space-y-2.5">
                  <div className="w-11 h-11 rounded-full bg-[#EEF3FA] text-[#163A70] grid place-items-center">
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-[#0F172A]">Pelaporan Geospasial Akurat</h3>
                  <p className="text-sm text-[#475467] leading-relaxed">
                    Tandai titik isu langsung pada peta Semarang dengan pemeriksaan duplikat 400 meter,
                    foto bukti lapangan, dan log status permanen.
                  </p>
                </div>
                <Link href="/issues" className="text-xs font-bold text-[#163A70] hover:underline">
                  Buka Peta Laporan
                </Link>
              </article>

              <article className="shape-card bg-white border border-[#E2E8F0] p-5 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md transition-shadow">
                <div className="space-y-2.5">
                  <div className="w-11 h-11 rounded-full bg-[#EDF7F5] text-[#0F6D5C] grid place-items-center">
                    <Megaphone className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-[#0F172A]">Musyawarah &amp; Kuorum Aspirasi</h3>
                  <p className="text-sm text-[#475467] leading-relaxed">
                    Ajukan gagasan penataan wilayah lengkap dengan pin koordinat, galang dukungan
                    1-akun-1-suara, dan ikuti diskusi resmi bersama dinas mitra.
                  </p>
                </div>
                <Link href="/voice" className="text-xs font-bold text-[#163A70] hover:underline">
                  Buka CIVORA Voice
                </Link>
              </article>

              <article className="shape-card bg-white border border-[#E2E8F0] p-5 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md transition-shadow">
                <div className="space-y-2.5">
                  <div className="w-11 h-11 rounded-full bg-[#FEF7EC] text-[#9A5B13] grid place-items-center">
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-[#0F172A]">Layanan Digital &amp; Transparansi</h3>
                  <p className="text-sm text-[#475467] leading-relaxed">
                    Akses direktori layanan publik Disdukcapil, Puskesmas, PJU, serta pantau progres
                    proyek dan bukti Before/After lapangan secara terbuka.
                  </p>
                </div>
                <Link href="/services" className="text-xs font-bold text-[#163A70] hover:underline">
                  Buka Portal Layanan
                </Link>
              </article>
            </div>
          </div>
        </section>

        {/* Verified Field Evidence */}
        <section className="bg-white border-t border-[#E2E8F0] py-10 sm:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                  Bukti Dampak Lapangan Terverifikasi
                </h2>
                <p className="mt-1 text-sm text-[#475467]">
                  Taman RW 04 Tembalang (CVR-2027-0001): 420 kg sampah terangkut bersama 24 relawan Komunitas Hijau.
                </p>
              </div>
              <Link href="/transparency" className={buttonClasses({ variant: "outline", size: "sm" })}>
                Uji Slider Before / After
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="shape-card relative overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]">
                <img
                  src={withBasePath("/images/impact-before.jpg")}
                  alt="Kondisi Taman RW 04 sebelum pembersihan"
                  className="w-full aspect-[16/10] object-cover block"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0F2442]/88 text-white text-xs font-semibold">
                  Sebelum Aksi
                </span>
              </div>
              <div className="shape-card relative overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]">
                <img
                  src={withBasePath("/images/impact-after.jpg")}
                  alt="Kondisi Taman RW 04 sesudah revitalisasi"
                  className="w-full aspect-[16/10] object-cover block"
                />
                <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#0F6D5C]/90 text-white text-xs font-semibold">
                  Sesudah Aksi &middot; Terverifikasi
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
