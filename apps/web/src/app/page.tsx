"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, SlidersHorizontal } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { buttonClasses } from "@/components/ui/primitives";
import { apiFetch, withBasePath } from "@/lib/api";
import { AnalyticsOverview } from "@/lib/types";

const CAPABILITY_INDEX = [
  {
    code: "01",
    title: "Peta & Pelaporan Geospasial",
    desc: "Tandai titik isu langsung pada peta Semarang lengkap dengan pemeriksaan duplikat 400 meter dan lini masa tindak lanjut.",
    href: "/issues",
    cta: "Buka Peta Laporan",
  },
  {
    code: "02",
    title: "Direktori Layanan Publik Terpadu",
    desc: "Cek syarat berkas, lokasi loket Disdukcapil hingga Puskesmas, dan ajukan permohonan layanan warga tanpa antre panjang.",
    href: "/services",
    cta: "Buka Layanan",
  },
  {
    code: "03",
    title: "Musyawarah & Kuorum Aspirasi",
    desc: "Ajukan gagasan penataan lingkungan beserta pin koordinat peta, galang suara warga, dan ikuti tanggapan dinas mitra.",
    href: "/voice",
    cta: "Buka CIVORA Voice",
  },
  {
    code: "04",
    title: "Action Network & Audit Before/After",
    desc: "Hubungkan isu lapangan dengan aksi relawan komunitas dan dokumentasi perbandingan foto sebelum serta sesudah penanganan.",
    href: "/community",
    cta: "Lihat Action Network",
  },
];

export default function HomePage() {
  const [stats, setStats] = useState<AnalyticsOverview | null>(null);
  const [sliderPos, setSliderPos] = useState(50);

  useEffect(() => {
    apiFetch<AnalyticsOverview>("/api/v1/analytics/overview")
      .then((res) => setStats(res.data))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB]">
      <PublicNavbar />

      <main id="main-content" className="flex-1">
        {/* Band 1: Asymmetric Editorial Civic Hero */}
        <section className="bg-white border-b border-[#E8EDF3] py-10 sm:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#163A70]">
                Pemerintah Kota Semarang &middot; Portal Partisipasi &amp; Layanan
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-[-0.03em] text-[#0F172A] leading-[1.08]">
                Layanan Publik, Peta Laporan, dan Musyawarah Warga dalam Satu Pintu
              </h1>
              <p className="text-sm sm:text-base text-[#475467] leading-relaxed max-w-xl">
                CIVORA menghubungkan warga, komunitas lapangan, dan dinas teknis Kota Semarang untuk
                pelaporan isu geospasial, pengurusan layanan harian, dan pemantauan bukti tuntas secara terbuka.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/login"
                  className={buttonClasses({ variant: "primary", size: "md", className: "px-6" })}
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

              <div className="pt-5 mt-2 border-t border-[#E8EDF3] grid grid-cols-3 divide-x divide-[#E8EDF3]">
                <div className="pr-3">
                  <div className="text-xl sm:text-2xl font-bold text-[#0F2442] tabular-nums">
                    {stats ? stats.kpis.total_reports : 8} Titik
                  </div>
                  <div className="text-xs text-[#64748B]">Laporan Terpetakan</div>
                </div>
                <div className="px-4">
                  <div className="text-xl sm:text-2xl font-bold text-[#0F6D5C] tabular-nums">
                    {stats ? `${stats.kpis.resolution_rate_percent}%` : "25%"}
                  </div>
                  <div className="text-xs text-[#64748B]">Rasio Penyelesaian</div>
                </div>
                <div className="pl-4">
                  <div className="text-xl sm:text-2xl font-bold text-[#0F2442] tabular-nums">
                    {stats ? `${stats.kpis.total_volunteer_hours}j` : "138.5j"}
                  </div>
                  <div className="text-xs text-[#64748B]">Jam Aksi Relawan</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-2.5">
              <div className="rounded-[14px] overflow-hidden border border-[#E8EDF3] bg-[#F8FAFC]">
                <img
                  src={withBasePath("/images/prop-mobility.jpg")}
                  alt="Koridor trotoar dan jalur sepeda modern di Kota Semarang"
                  className="w-full aspect-[16/10] object-cover block"
                />
              </div>
              <div className="flex items-center justify-between text-xs text-[#64748B] px-0.5">
                <span>Koridor Simpang Lima - Pandanaran, Kota Semarang</span>
                <span className="font-medium text-[#0F6D5C]">Data Wilayah Tervalidasi</span>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: Editorial Ruled Capabilities Index (No 3-Card AI Slop Grid) */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#163A70]">
                Arsitektur Ruang Kerja
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#0F172A] leading-tight">
                Satu Alur Jelas dari Laporan Warga hingga Bukti Nyata
              </h2>
              <p className="text-sm text-[#475467] leading-relaxed">
                Setiap warga, komunitas penggerak, maupun instansi dinas mendapatkan kewenangan yang
                terpisah jelas agar penanganan masalah lapangan berjalan efektif.
              </p>
              <div className="pt-1">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#163A70] hover:text-[#0F2442]"
                >
                  <span>Buka Ruang Kerja Portal</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 border-t border-[#E2E8F0] divide-y divide-[#E2E8F0]">
              {CAPABILITY_INDEX.map((item) => (
                <Link
                  key={item.code}
                  href={item.href}
                  className="group py-5 flex items-start justify-between gap-5 hover:bg-white/60 px-2 sm:px-3 transition-colors"
                >
                  <div className="flex items-start gap-4 sm:gap-5">
                    <span className="text-sm font-bold text-[#163A70] tabular-nums pt-0.5 shrink-0">
                      {item.code}
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-base sm:text-lg font-semibold text-[#0F172A] group-hover:text-[#163A70] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#475467] leading-relaxed max-w-xl">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 text-[#64748B] group-hover:text-[#163A70] group-hover:translate-x-1 transition-all shrink-0 mt-1.5"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Band 3: Interactive Before / After Proof Showcase */}
        <section className="bg-white border-t border-[#E8EDF3] py-12 sm:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#0F6D5C]">
                Bukti Penanganan Terverifikasi
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#0F172A] leading-tight">
                Taman RW 04 Tembalang: Sebelum &amp; Sesudah Aksi
              </h2>
              <p className="text-sm text-[#475467] leading-relaxed">
                Geser pembanding foto di samping untuk melihat hasil kolaborasi 24 relawan dalam
                mengangkut 420 kg sampah plastik dan menata ulang drainase tepi taman.
              </p>
              <div className="grid grid-cols-2 gap-4 py-3 border-y border-[#E8EDF3]">
                <div>
                  <div className="text-xl font-bold text-[#0F172A] tabular-nums">420 kg</div>
                  <div className="text-xs text-[#64748B]">Sampah Terangkut</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-[#0F6D5C] tabular-nums">24 Relawan</div>
                  <div className="text-xs text-[#64748B]">72 Jam Kontribusi</div>
                </div>
              </div>
              <Link
                href="/transparency"
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                Buka Observatorium Transparansi
              </Link>
            </div>

            <div className="lg:col-span-7">
              <div className="relative w-full aspect-[16/10] rounded-[14px] overflow-hidden border border-[#E8EDF3] bg-[#F8FAFC] select-none">
                <img
                  src={withBasePath("/images/impact-after.jpg")}
                  alt="Kondisi Taman RW 04 sesudah revitalisasi"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                >
                  <img
                    src={withBasePath("/images/impact-before.jpg")}
                    alt="Kondisi Taman RW 04 sebelum pembersihan"
                    className="w-full h-full object-cover"
                  />
                </div>
                <label htmlFor="landing-compare" className="visually-hidden">
                  Geser perbandingan sebelum dan sesudah aksi
                </label>
                <input
                  id="landing-compare"
                  type="range"
                  min={5}
                  max={95}
                  value={sliderPos}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  className="absolute inset-0 z-20 w-full h-full opacity-0 cursor-ew-resize"
                />
                <div
                  className="absolute top-0 bottom-0 z-10 w-0.5 bg-white shadow pointer-events-none"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#0F2442] text-white border-2 border-white shadow-md flex items-center justify-center">
                    <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                  </div>
                </div>
                <span className="absolute bottom-3 left-3 z-10 rounded-[6px] bg-[#0F2442]/85 text-white px-2.5 py-1 text-[11px] font-semibold pointer-events-none">
                  Sebelum Aksi
                </span>
                <span className="absolute bottom-3 right-3 z-10 rounded-[6px] bg-[#0F6D5C]/90 text-white px-2.5 py-1 text-[11px] font-semibold pointer-events-none">
                  Sesudah Aksi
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
