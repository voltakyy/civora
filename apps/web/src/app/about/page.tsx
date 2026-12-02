import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Layers, ShieldCheck, Users } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { Button } from "@/components/ui/primitives";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F2]">
      <PublicNavbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <section className="space-y-4">
          <span className="inline-flex rounded-full bg-[#E8F4F1] border border-[#70B7A5]/60 px-3 py-1 text-xs font-bold text-[#153B50]">
            Tentang Ekosistem CIVORA
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#153B50] leading-tight">
            Masyarakat Bukan Hanya Penerima Layanan Publik, Tetapi Bagian Aktif dari Pembangunan.
          </h1>
          <p className="text-base text-[#586970] leading-relaxed">
            CIVORA dirancang untuk Techcomfest 2027 (tema Smart Governance &amp; Public Service)
            sebagai platform kolaborasi sipil yang menjembatani kesenjangan antara pelaporan warga,
            kewenangan pemerintah, dan kapasitas komunitas sosial serta kampus.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="civic-card p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#586970]">Portal Pengaduan Konvensional</h2>
            <ul className="space-y-2 text-sm text-[#586970] list-disc pl-4">
              <li>Warga melapor lalu hanya menunggu di luar proses.</li>
              <li>Seluruh masalah menumpuk di antrean instansi meski sebagian dapat ditangani gotong royong.</li>
              <li>Komunitas &amp; mahasiswa sulit menemukan titik masalah nyata yang butuh bantuan.</li>
              <li>Minim dokumentasi dampak jangka panjang.</li>
            </ul>
          </div>

          <div className="civic-card p-6 border-[#167D83]/50 bg-white space-y-3">
            <h2 className="text-lg font-bold text-[#153B50]">Pendekatan CIVORA Action Network</h2>
            <ul className="space-y-2 text-sm text-[#172D38]">
              {[
                "Identifikasi masalah berbasis peta + deteksi potensi duplikat.",
                "Pemilahan jalur transparan: Kewenangan Instansi vs. Aksi Komunitas vs. Hybrid.",
                "Komunitas & kampus terverifikasi dapat menautkan kegiatan langsung ke laporan.",
                "Dokumentasi Before/After dan audit trail permanen menutup siklus penyelesaian.",
              ].map((txt) => (
                <li key={txt} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#27845B] shrink-0 mt-0.5" />
                  <span>{txt}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="civic-card p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#167D83]" />
            <h2 className="text-xl font-bold text-[#153B50]">Enam Aktor dalam Ekosistem</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            {[
              { title: "Warga (Citizens)", desc: "Melapor, mendukung usulan pembangunan, memantau progres." },
              { title: "Relawan (Volunteers)", desc: "Mendaftar kegiatan sosial, hadir lapangan, mencatat kontribusi." },
              { title: "Organisasi Komunitas", desc: "Mengubah laporan Action Network menjadi aksi bersih/edukasi." },
              { title: "Institusi Pendidikan", desc: "Menyalurkan KKN & pengabdian mahasiswa ke kebutuhan wilayah." },
              { title: "Instansi Mitra", desc: "Memverifikasi laporan kewenangan & memberi tanggapan resmi." },
              { title: "Administrator", desc: "Memoderasi konten & memverifikasi kredensial organisasi." },
            ].map((r) => (
              <div key={r.title} className="rounded-xl bg-[#F4F6F2] p-4 border border-[#E2E9E6]">
                <div className="font-bold text-[#172D38]">{r.title}</div>
                <p className="text-xs text-[#586970] mt-1">{r.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="civic-card p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#167D83]" />
            <h2 className="text-xl font-bold text-[#153B50]">Peta Jalan Ekspansi Berkelanjutan</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs">
            {[
              "Tahap 1: Pilot Wilayah (Kota Semarang)",
              "Tahap 2: Ekspansi Tingkat Kota/Kabupaten",
              "Tahap 3: Integrasi Komunitas & Kampus Lebih Luas",
              "Tahap 4: Kemitraan Resmi Pemda & OPD",
              "Tahap 5: Jaringan CIVORA Lintas Daerah",
            ].map((step) => (
              <div key={step} className="rounded-xl border border-[#E2E9E6] bg-[#F9FAF8] p-3.5 font-semibold text-[#172D38]">
                {step}
              </div>
            ))}
          </div>
          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E9E6]">
            <div className="flex items-center gap-2 text-xs text-[#586970]">
              <ShieldCheck className="w-4 h-4 text-[#167D83]" />
              Layanan dasar bagi masyarakat tetap terbuka dan inklusif.
            </div>
            <Link href="/issues">
              <Button variant="primary" size="sm">
                Jelajahi Platform <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
