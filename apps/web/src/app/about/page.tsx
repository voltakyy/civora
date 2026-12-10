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
    <div className="min-h-screen flex flex-col bg-[#F6F8FB]">
      <PublicNavbar />

      <main
        id="main-content"
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10 space-y-11"
      >
        <section className="space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#163A70]">
            Tentang CIVORA &middot; Kota Semarang
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] text-[#0F172A] leading-[1.06] max-w-4xl">
            Masyarakat Bukan Hanya Penerima Layanan, Melainkan Penggerak Solusi.
          </h1>
          <p className="text-sm sm:text-base text-[#475467] leading-relaxed max-w-2xl">
            Satu jalur terpadu yang menghubungkan laporan warga, relawan komunitas, kampus, dan mitra instansi hingga dampak lapangan terbukti.
          </p>
        </section>

        {/* Interactive Closed-Loop Explorer */}
        <section className="rounded-[14px] bg-[#0F2442] text-white p-6 sm:p-9 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#93C5FD]">
                Diagram Interaktif Siklus Tertutup
              </div>
              <h2 className="text-2xl font-semibold text-white mt-1">
                Bagaimana Satu Isu Berubah Jadi Bukti Nyata
              </h2>
            </div>
            <span className="text-xs text-[#CBD5E1]">Klik simpul untuk menelusuri mekanisme</span>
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
                    className={`w-full text-left px-5 py-4 rounded-[12px] transition-all flex items-center justify-between gap-3 ${
                      selected
                        ? "bg-[#163A70] text-white font-semibold"
                        : "bg-white/8 text-[#CBD5E1] hover:bg-white/14 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-3 text-sm sm:text-base">
                      <span className="tabular-nums font-bold">{node.code}</span>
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

            <div className="lg:col-span-6 rounded-[12px] bg-white text-[#0F172A] p-7 sm:p-8 space-y-3.5">
              <span className="inline-block rounded-[6px] bg-[#EEF3FA] text-[#163A70] px-2.5 py-0.5 text-xs font-semibold tabular-nums">
                Simpul {LOOP_NODES[activeNode].code}
              </span>
              <h3 className="text-2xl font-semibold text-[#0F172A]">
                {LOOP_NODES[activeNode].name}
              </h3>
              <p className="text-sm sm:text-base text-[#475467] leading-relaxed">
                {LOOP_NODES[activeNode].detail}
              </p>
            </div>
          </div>
        </section>

        {/* Open Two-Column Paradigm Contrast */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-y border-[#E8EDF3] py-10">
          <div className="lg:col-span-5 space-y-3">
            <span className="inline-block rounded-[6px] bg-[#F1F5F9] px-3 py-1 text-xs font-semibold text-[#475467]">
              Model Lama
            </span>
            <h2 className="text-2xl font-semibold text-[#475467]">Portal Aduan Satu Arah</h2>
            <ul className="space-y-2.5 text-sm text-[#64748B] leading-relaxed">
              <li>Warga melapor lalu menunggu tanpa kejelasan progres.</li>
              <li>Seluruh aduan menumpuk di satu meja instansi.</li>
              <li>Komunitas &amp; kampus sulit menemukan titik kebutuhan sosial.</li>
              <li>Minim bukti perbandingan Before/After lapangan.</li>
            </ul>
          </div>

          <div className="lg:col-span-7 rounded-[12px] bg-white border border-[#E8EDF3] p-6 sm:p-8 space-y-4">
            <span className="inline-block rounded-[6px] bg-[#EEF3FA] text-[#163A70] px-3 py-1 text-xs font-semibold">
              Pendekatan CIVORA
            </span>
            <h2 className="text-2xl font-semibold text-[#0F172A]">Action Network &amp; Audit Terbuka</h2>
            <ul className="space-y-3 text-sm text-[#0F172A]">
              {[
                "Peta laporan dengan deteksi otomatis duplikat radius 400m.",
                "Pemilahan jalur: Instansi, Aksi Komunitas, atau Hybrid.",
                "Komunitas & kampus adopsi laporan jadi kegiatan relawan nyata.",
                "Dokumentasi Before/After menutup setiap status penyelesaian.",
              ].map((txt) => (
                <li key={txt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0F6D5C] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{txt}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 6 Actors: Open Ruled Table Strip */}
        <section className="space-y-6">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#163A70]" aria-hidden="true" />
            <h2 className="text-2xl font-semibold text-[#0F172A]">Peran Nyata Setiap Unsur Masyarakat</h2>
          </div>
          <ul className="border-t border-[#E8EDF3] divide-y divide-[#E8EDF3]">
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
                  <span className="text-xs font-bold text-[#163A70] tabular-nums w-6">
                    0{i + 1}
                  </span>
                  <strong className="text-base font-semibold text-[#0F172A]">{r.title}</strong>
                </div>
                <p className="text-xs sm:text-sm text-[#475467] sm:text-right max-w-md">{r.desc}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Horizontal Stepped Roadmap Spine */}
        <section className="space-y-6">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-[#163A70]" aria-hidden="true" />
            <h2 className="text-2xl font-semibold text-[#0F172A]">Lima Tahap Pertumbuhan Ekosistem</h2>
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
                className={`min-w-[220px] lg:min-w-0 p-5 rounded-[12px] text-xs font-semibold leading-relaxed ${
                  i === 0
                    ? "bg-[#0F2442] text-white"
                    : "bg-white border border-[#E8EDF3] text-[#0F172A]"
                }`}
              >
                {step}
              </li>
            ))}
          </ol>
          <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#E8EDF3]">
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <ShieldCheck className="w-4 h-4 text-[#0F6D5C]" aria-hidden="true" />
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
