"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Layers, ShieldCheck, Users } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { KineticLink, StudioSectionHead } from "@/components/ui/primitives";
import { MaskedHeadline, RevealStage } from "@/components/ui/motion";

const LOOP_NODES = [
  {
    code: "01",
    name: "Laporan Peta Warga",
    detail:
      "Pelapor menandai koordinat Leaflet, mengunggah bukti foto lapangan, dan sistem mendeteksi laporan serupa dalam radius 400 meter.",
  },
  {
    code: "02",
    name: "Triage & Pemilahan Jalur",
    detail:
      "Moderator mengklasifikasikan kewenangan: instansi pemerintah daerah, Action Network komunitas/kampus, atau kolaborasi hybrid.",
  },
  {
    code: "03",
    name: "Mobilisasi Relawan & Instansi",
    detail:
      "Mitra terverifikasi menerbitkan kegiatan terbuka dengan kuota relawan, atau instansi memperbarui tindak lanjut teknis.",
  },
  {
    code: "04",
    name: "Foto Before/After & Audit",
    detail:
      "Laporan hanya ditandai selesai setelah dokumentasi perubahan kondisi fisik terbit di lini masa transparansi publik.",
  },
];

export default function AboutPage() {
  const [activeNode, setActiveNode] = useState(0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3]">
      <PublicNavbar />

      <main
        id="main-content"
        className="flex-1 civic-page-mount max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16"
      >
        <section className="space-y-6">
          <StudioSectionHead
            index="01"
            label="Manifesto Ekosistem CIVORA"
            meta="Techcomfest 2027"
          />
          <MaskedHeadline
            immediate
            text="Masyarakat Bukan Hanya Penerima Layanan, Melainkan Penggerak Solusi."
            as="h1"
            className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.03em] text-[#1C2B24] leading-[1.06] max-w-4xl"
          />
          <p className="text-base sm:text-lg text-[#43544B] leading-relaxed max-w-3xl">
            CIVORA dirancang untuk Techcomfest 2027 (tema Smart Governance &amp; Public Service)
            untuk menjembatani kesenjangan antara pelaporan warga, kewenangan pemerintah, dan
            kapasitas gotong royong komunitas serta kampus.
          </p>
        </section>

        {/* Interactive Architectural Closed-Loop Explorer (Non-boxy SVG flow + interactive switcher) */}
        <RevealStage variant="arch-unfold">
          <section className="shape-chamfer-lg bg-[#1C2B24] text-white p-7 sm:p-10 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#F28C38]">
                  Diagram Interaktif Siklus Tertutup
                </div>
                <h2 className="text-2xl font-extrabold text-white mt-1">
                  Bagaimana Satu Isu Berubah Jadi Bukti Nyata
                </h2>
              </div>
              <span className="text-xs text-[#CDE7D8]">Klik simpul untuk menelusuri mekanisme</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-2.5">
                {LOOP_NODES.map((node, idx) => {
                  const selected = activeNode === idx;
                  return (
                    <button
                      key={node.code}
                      type="button"
                      onClick={() => setActiveNode(idx)}
                      className={`w-full text-left px-5 py-4 rounded-2xl transition-all flex items-center justify-between gap-3 ${
                        selected
                          ? "bg-[#F28C38] text-[#1C2B24] font-bold translate-x-1"
                          : "bg-white/8 text-[#D8E6DD] hover:bg-white/14 hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-3 text-sm sm:text-base">
                        <span className="tabular-nums font-extrabold">{node.code}</span>
                        <span>{node.name}</span>
                      </span>
                      <ArrowRight
                        className={`w-4 h-4 transition-transform ${selected ? "translate-x-1" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-6 shape-arch-soft bg-[#FAF8F3] text-[#1C2B24] p-7 sm:p-9 space-y-4">
                <span className="inline-block rounded-full bg-[#1F6F54] text-white px-3 py-1 text-xs font-bold tabular-nums">
                  Simpul {LOOP_NODES[activeNode].code}
                </span>
                <h3 className="text-2xl font-extrabold text-[#1C2B24]">
                  {LOOP_NODES[activeNode].name}
                </h3>
                <p className="text-sm sm:text-base text-[#43544B] leading-relaxed">
                  {LOOP_NODES[activeNode].detail}
                </p>
              </div>
            </div>
          </section>
        </RevealStage>

        {/* Open Two-Column Paradigm Contrast (No small boxes inside!) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-y border-[#DCE4DB] py-10">
          <div className="lg:col-span-5 space-y-4">
            <span className="shape-diagonal-tab inline-block bg-white border border-[#DCE4DB] px-3.5 py-1 text-xs font-bold text-[#55685E]">
              Model Lama
            </span>
            <h2 className="text-2xl font-bold text-[#43544B]">Portal Pengaduan Satu Arah</h2>
            <ul className="space-y-3 text-sm text-[#55685E] leading-relaxed">
              <li>Warga mengirim tiket aduan lalu menunggu di luar proses tanpa visibilitas.</li>
              <li>Seluruh masalah menumpuk di antrean instansi meski sebagian dapat dikerjakan bersama.</li>
              <li>Komunitas dan mahasiswa kesulitan menemukan titik kebutuhan sosial tervalidasi.</li>
              <li>Minim dokumentasi perbandingan Before/After jangka panjang.</li>
            </ul>
          </div>

          <div className="lg:col-span-7 shape-leaf bg-[#E9F5EE] border border-[#1F6F54]/20 p-7 sm:p-9 space-y-5">
            <span className="shape-diagonal-tab inline-block bg-[#F28C38] px-3.5 py-1 text-xs font-bold text-[#1C2B24]">
              Inovasi Ekosistem CIVORA
            </span>
            <h2 className="text-2xl font-extrabold text-[#1C2B24]">Pendekatan CIVORA Action Network</h2>
            <ul className="space-y-3.5 text-sm sm:text-base text-[#1C2B24]">
              {[
                "Identifikasi masalah berbasis koordinat peta plus deteksi otomatis laporan duplikat 400m.",
                "Pemilahan jalur transparan: Kewenangan Instansi vs. Aksi Komunitas vs. Kolaborasi Hybrid.",
                "Komunitas dan kampus terverifikasi menautkan kegiatan relawan langsung ke kode laporan.",
                "Dokumentasi Before/After serta jejak audit permanen menutup siklus penyelesaian.",
              ].map((txt) => (
                <li key={txt} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#1F6F54] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{txt}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 6 Actors: Open Ruled Table Strip (No 6 Uniform Cards!) */}
        <section className="space-y-6">
          <StudioSectionHead
            index="02"
            label="Enam Aktor dalam Ekosistem"
            meta="Kolaborasi Terstruktur"
          />
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#1F6F54]" aria-hidden="true" />
            <h2 className="text-2xl font-extrabold text-[#1C2B24]">Peran Nyata Setiap Unsur Masyarakat</h2>
          </div>
          <ul className="border-t border-[#DCE4DB] divide-y divide-[#DCE4DB]">
            {[
              { title: "Warga (Citizens)", desc: "Melapor isu berpeta, mendukung usulan pembangunan, memantau progres." },
              { title: "Relawan (Volunteers)", desc: "Mendaftar kegiatan lapangan, hadir membantu, dan mencatat jam kontribusi." },
              { title: "Organisasi Komunitas", desc: "Mengubah laporan Action Network menjadi aksi bersih atau edukasi warga." },
              { title: "Institusi Pendidikan", desc: "Menyalurkan program KKN dan pengabdian mahasiswa ke kebutuhan wilayah." },
              { title: "Instansi Mitra", desc: "Memverifikasi laporan teknis dan menerbitkan tanggapan resmi." },
              { title: "Administrator", desc: "Memoderasi konten serta memverifikasi kredensial organisasi pelaksana." },
            ].map((r, i) => (
              <li
                key={r.title}
                className="civic-ruled-row py-4 px-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex items-center gap-4">
                  <span className="text-xs font-extrabold text-[#1F6F54] tabular-nums w-6">
                    0{i + 1}
                  </span>
                  <strong className="text-base font-extrabold text-[#1C2B24]">{r.title}</strong>
                </div>
                <p className="text-xs sm:text-sm text-[#43544B] sm:text-right max-w-md">{r.desc}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Horizontal Stepped Roadmap Spine */}
        <section className="space-y-6">
          <StudioSectionHead
            index="03"
            label="Peta Jalan Ekspansi"
            meta="Skalabilitas Berkelanjutan"
          />
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-[#1F6F54]" aria-hidden="true" />
            <h2 className="text-2xl font-extrabold text-[#1C2B24]">Lima Tahap Pertumbuhan Ekosistem</h2>
          </div>
          <ol className="flex gap-4 overflow-x-auto pb-3 lg:grid lg:grid-cols-5 lg:overflow-visible">
            {[
              "Tahap 1: Pilot Wilayah (Kota Semarang)",
              "Tahap 2: Ekspansi Tingkat Kota / Kabupaten",
              "Tahap 3: Integrasi Kampus & Komunitas Luas",
              "Tahap 4: Kemitraan Resmi Pemda & OPD",
              "Tahap 5: Jaringan CIVORA Lintas Daerah",
            ].map((step, i) => (
              <li
                key={step}
                className={`min-w-[220px] lg:min-w-0 p-5 text-xs font-bold leading-relaxed ${
                  i === 0
                    ? "shape-chamfer bg-[#1C2B24] text-[#F28C38]"
                    : "shape-leaf bg-white border border-[#DCE4DB] text-[#1C2B24]"
                }`}
              >
                {step}
              </li>
            ))}
          </ol>
          <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE4DB]">
            <div className="flex items-center gap-2 text-xs text-[#55685E]">
              <ShieldCheck className="w-4 h-4 text-[#1F6F54]" aria-hidden="true" />
              <span>Akses dasar pelaporan bagi masyarakat tetap terbuka dan inklusif.</span>
            </div>
            <KineticLink href="/issues" label="Jelajahi Peta Laporan" tone="primary" />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
