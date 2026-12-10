"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Layers, Lock, Mail, ShieldCheck, Users } from "lucide-react";
import { GovMasthead } from "@/components/civora/GovMasthead";
import { useAuth } from "@/components/providers/AuthProvider";
import { buttonClasses, cn } from "@/components/ui/primitives";

const DEMO_ACCOUNTS = [
  {
    roleTag: "Warga Pilot",
    label: "Raka Pratama",
    email: "warga@civora.id",
    desc: "Buat laporan berpeta, dukung usulan CIVORA Voice, daftar relawan.",
  },
  {
    roleTag: "Komunitas Hijau",
    label: "Sari Kusuma",
    email: "komunitas@civora.id",
    desc: "Kelola kampanye, buka shift relawan & unggah bukti Before/After.",
  },
  {
    roleTag: "Mitra Instansi",
    label: "Budi Santoso",
    email: "dinas@civora.id",
    desc: "Disposisi laporan, proses antrean layanan, dan ekspor audit.",
  },
  {
    roleTag: "Admin Kota",
    label: "Nadia Admin",
    email: "admin@civora.id",
    desc: "Tata kelola RBAC, verifikasi organisasi & moderasi lintas modul.",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("warga@civora.id");
  const [password, setPassword] = useState("Password123!");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submitLogin = async (targetEmail: string, targetPass: string) => {
    setError(null);
    setLoading(true);
    try {
      await login(targetEmail, targetPass);
      const rawNext =
        typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("next") : null;
      const safeNext = rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/dashboard";
      router.push(safeNext);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal masuk ke ruang kerja.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitLogin(email, password);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F5F9]">
      <GovMasthead fullWidth />

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Sovereign Navy Geometric Rings Panel */}
        <aside
          className="lg:col-span-5 relative overflow-hidden bg-[#0F2442] text-[#F8FAFC] p-7 sm:p-10 flex flex-col justify-between gap-8"
          style={{
            backgroundImage:
              "radial-gradient(circle at 105% 12%, rgba(255,255,255,0.06) 0 140px, transparent 141px), radial-gradient(circle at 105% 12%, rgba(255,255,255,0.04) 0 240px, transparent 241px), radial-gradient(circle at -8% 96%, rgba(255,255,255,0.05) 0 180px, transparent 181px)",
          }}
        >
          <div className="space-y-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#CBD5E1] hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Kembali ke Beranda Publik
            </Link>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[10px] bg-white text-[#0F2442] grid place-items-center shrink-0">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="font-bold text-base text-white">CIVORA</div>
                <div className="text-xs text-[#B6C8E4]">Pemerintah Kota Semarang</div>
              </div>
            </div>

            <div className="space-y-2.5">
              <h1 className="text-2xl sm:text-[1.72rem] font-bold leading-snug text-white">
                Akses Terpadu Berbasis Peran untuk Layanan &amp; Tata Kelola Kota
              </h1>
              <p className="text-sm text-[#CBD5E1] leading-relaxed max-w-md">
                Masuk menggunakan akun warga, penggerak komunitas, pegawai dinas mitra, atau
                administrator kota. Hak akses modul dan kewenangan disposisi disesuaikan otomatis.
              </p>
            </div>

            <ul className="space-y-3 text-xs sm:text-sm text-[#E2E8F0]">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#93C5FD] mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-white">Pemisahan Kewenangan (RBAC):</strong> Warga melapor
                  dan ikut relawan; Komunitas mengelola kampanye; Instansi memverifikasi disposisi.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Layers className="w-4 h-4 text-[#93C5FD] mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-white">Jejak Audit Transparan:</strong> Setiap perubahan
                  status laporan dan moderasi peran tercatat permanen.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Users className="w-4 h-4 text-[#93C5FD] mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-white">Satu Akun Terintegrasi:</strong> Peta Laporan,
                  CIVORA Voice, Layanan Publik, dan Transparansi APBD.
                </span>
              </li>
            </ul>
          </div>

          <div className="text-xs text-[#94A3B8]">
            Mode Simulasi Pilot Semarang &middot; Pilih akun di kanan atau masukkan kredensial Anda.
          </div>
        </aside>

        {/* Auth Card */}
        <main id="main-content" className="lg:col-span-7 p-5 sm:p-10 flex items-center justify-center">
          <section className="shape-card w-full max-w-md bg-white border border-[#E2E8F0] p-6 sm:p-8 shadow-sm space-y-5">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A]">Masuk ke Ruang Kerja CIVORA</h2>
              <p className="mt-1 text-xs sm:text-sm text-[#475467]">
                Masukkan email dan kata sandi akun Anda atau pilih akun pilot di bawah.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-[10px] border border-[#FECACA] bg-[#FEF3F2] px-3.5 py-2.5 text-xs font-semibold text-[#B42318]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label htmlFor="login-email" className="text-xs font-bold text-[#0F172A]">
                  Email Akun
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-[#667085] absolute left-3.5 pointer-events-none" aria-hidden="true" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@civora.id"
                    className="shape-input-studio w-full h-10 pl-10 pr-3 border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="login-pass" className="text-xs font-bold text-[#0F172A]">
                  Kata Sandi
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-[#667085] absolute left-3.5 pointer-events-none" aria-hidden="true" />
                  <input
                    id="login-pass"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password123!"
                    className="shape-input-studio w-full h-10 pl-10 pr-3 border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={buttonClasses({ variant: "primary", className: "w-full min-h-10" })}
              >
                {loading ? "Memverifikasi..." : "Masuk ke Ruang Kerja"}
              </button>
            </form>

            <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5">
              <div className="text-xs font-semibold text-[#475467]">
                Akun Simulasi Pilot (1-Klik)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((acc) => {
                  const active = email === acc.email;
                  return (
                    <button
                      key={acc.email}
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setEmail(acc.email);
                        setPassword("Password123!");
                        submitLogin(acc.email, "Password123!");
                      }}
                      className={cn(
                        "rounded-[10px] border p-2.5 text-left transition-colors",
                        active
                          ? "border-[#163A70] bg-[#EEF3FA]"
                          : "border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#163A70] hover:bg-[#EEF3FA]"
                      )}
                    >
                      <div className="text-xs font-bold text-[#0F172A]">{acc.roleTag}</div>
                      <div className="text-[11px] text-[#667085]">{acc.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="text-center text-xs text-[#667085]">
              Belum punya akun warga?{" "}
              <Link href="/register" className="font-semibold text-[#163A70] hover:underline">
                Daftar Akun Baru
              </Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
