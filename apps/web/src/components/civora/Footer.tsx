import React from "react";
import Link from "next/link";
import { ShieldCheck, Sparkles, Users } from "lucide-react";
import { RevealStage } from "@/components/ui/motion";

export function Footer() {
  return (
    <footer className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-6 sm:pb-10">
      <div className="bg-[#1C2B24] text-[#FAF8F3] rounded-[34px] sm:rounded-[52px] px-6 sm:px-10 lg:px-12 pt-12 sm:pt-14 pb-8 sm:pb-10 space-y-11 shadow-md overflow-hidden">
        {/* Monumental Hatypo-style Architectural Banner */}
        <RevealStage variant="curtain" className="pb-10 border-b border-white/15 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.035em] leading-[1.06]">
            <span className="text-white">Laporan</span>
            <span className="shape-leaf inline-flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14 bg-[#1F6F54] text-[#CDE7D8]">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </span>
            <span className="text-[#CDE7D8]">Gotong Royong</span>
            <span className="shape-stepped-tab border-white/20 inline-flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14 bg-white/10 text-[#CDE7D8]">
              <Users className="w-6 h-6" aria-hidden="true" />
            </span>
            <span className="text-white">Dampak Nyata</span>
          </div>
        </RevealStage>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#1F6F54] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-[#CDE7D8]" aria-hidden="true" />
              </div>
              <div>
                <div className="font-bold text-lg text-white">CIVORA</div>
                <div className="text-xs text-[#CDE7D8]">Connected Civic Ecosystem</div>
              </div>
            </div>
            <p className="text-sm text-[#D8E6DD] leading-relaxed max-w-md">
              Menghubungkan warga, pemerintah, komunitas, institusi pendidikan, dan relawan dalam
              satu siklus kolaborasi dari pengaduan peta hingga bukti Before/After yang dapat diaudit.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/8 border border-white/15 px-3.5 py-1.5 text-xs text-[#CDE7D8]">
              Techcomfest 2027 (Smart Governance &amp; Public Service)
            </div>
          </div>

          <nav aria-label="Ekosistem modul" className="md:col-span-3 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#CDE7D8]">
              Ekosistem Modul
            </div>
            <ul className="space-y-2 text-sm text-[#D8E6DD]">
              <li>
                <Link href="/issues" className="civic-studio-link hover:text-white min-h-8">
                  CIVORA Report (Peta &amp; Isu)
                </Link>
              </li>
              <li>
                <Link href="/community" className="civic-studio-link hover:text-white min-h-8">
                  CIVORA Action Network
                </Link>
              </li>
              <li>
                <Link href="/voice" className="civic-studio-link hover:text-white min-h-8">
                  CIVORA Voice (Aspirasi)
                </Link>
              </li>
              <li>
                <Link href="/services" className="civic-studio-link hover:text-white min-h-8">
                  CIVORA Service (Direktori)
                </Link>
              </li>
              <li>
                <Link href="/transparency" className="civic-studio-link hover:text-white min-h-8">
                  Transparansi &amp; Insight
                </Link>
              </li>
            </ul>
          </nav>

          <div className="md:col-span-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#CDE7D8]">
              Prinsip Tata Kelola
            </div>
            <p className="text-xs text-[#D8E6DD] leading-relaxed">
              CIVORA menghormati kewenangan instansi pemerintah tanpa klaim integrasi resmi tanpa
              kemitraan terverifikasi. Entitas bertanda Simulasi Pilot memakai skenario Kota Semarang
              untuk demonstrasi Techcomfest 2027.
            </p>
            <div className="pt-2 flex flex-wrap gap-5 text-xs">
              <Link href="/about" className="civic-studio-link text-[#CDE7D8] font-semibold hover:text-white min-h-8">
                Tentang &amp; Peta Jalan
              </Link>
              <Link href="/login" className="civic-studio-link text-[#CDE7D8] font-semibold hover:text-white min-h-8">
                Portal Akun &amp; Demo
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#D8E6DD]/80">
          <span>Transparansi Data Pilot: skenario aktif Kota Semarang (Techcomfest 2027)</span>
          <span className="tabular-nums">Wilayah Pilot Semarang · 2027</span>
        </div>
      </div>
    </footer>
  );
}
