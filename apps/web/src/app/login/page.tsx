"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, ShieldCheck } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { KineticButton } from "@/components/ui/primitives";
import { MaskedHeadline, RevealStage } from "@/components/ui/motion";
import { useAuth } from "@/components/providers/AuthProvider";

const DEMO_ACCOUNTS = [
  {
    roleTag: "Citizen",
    label: "Warga & Relawan",
    email: "warga@civora.id",
    desc: "Buat laporan berpeta, dukung usulan CIVORA Voice, daftar relawan.",
  },
  {
    roleTag: "Community",
    label: "Pengurus Komunitas (Verified)",
    email: "komunitas@civora.id",
    desc: "Inisiasi aksi di Action Network & unggah bukti Before/After.",
  },
  {
    roleTag: "Authority",
    label: "Mitra Instansi (Simulasi)",
    email: "dinas@civora.id",
    desc: "Terima eskalasi laporan, perbarui progres, dan tanggapi usulan.",
  },
  {
    roleTag: "Admin",
    label: "Administrator Platform",
    email: "admin@civora.id",
    desc: "Verifikasi organisasi baru, moderasi laporan & klasifikasi jalur.",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submitLogin = async (targetEmail: string, targetPass: string) => {
    setError(null);
    setLoading(true);
    try {
      await login(targetEmail, targetPass);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal masuk");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitLogin(email, password);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3]">
      <PublicNavbar />

      <main
        id="main-content"
        className="flex-1 civic-page-mount max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-9 items-start"
      >
        {/* Asymmetric Arch-Soft Form Sheet (HOMELLO airiness without stiff borders) */}
        <RevealStage variant="slide-up" className="lg:col-span-6">
          <section className="shape-arch-soft bg-white border border-[#DCE4DB] p-7 sm:p-11 space-y-6 shadow-[0_24px_55px_-28px_rgba(28,43,36,0.14)]">
            <div className="space-y-2 pt-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1F6F54]">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Portal Akses Ekosistem CIVORA
              </div>
              <MaskedHeadline
                immediate
                text="Masuk ke Ruang Kerja"
                as="h1"
                className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#1C2B24]"
              />
              <p className="text-sm text-[#43544B] leading-relaxed">
                Kelola laporan warga, koordinasikan kegiatan komunitas, atau verifikasi aksi wilayah.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="shape-leaf border border-[#A93232]/35 bg-[#FBECEC] px-4 py-3 text-xs font-semibold text-[#A93232]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="text-xs font-bold text-[#1C2B24] block">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#55685E] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.id"
                    className="w-full h-12 pl-11 pr-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm text-[#1C2B24] focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-password" className="text-xs font-bold text-[#1C2B24] block">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#55685E] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full h-12 pl-11 pr-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm text-[#1C2B24] focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <KineticButton
                type="submit"
                disabled={loading}
                label={loading ? "Memverifikasi sesi..." : "Masuk ke Ruang Kerja"}
                tone="primary"
                size="lg"
                className="w-full"
              />
            </form>

            <p className="text-xs text-center text-[#55685E] pt-2">
              Belum memiliki akun warga?{" "}
              <Link href="/register" className="civic-studio-link font-bold text-[#1F6F54]">
                Daftar Sekarang
              </Link>
            </p>
          </section>
        </RevealStage>

        {/* Chamfered Dark Vault Switcher (Unboxed interactive ruled items inside) */}
        <RevealStage variant="arch-unfold" delayMs={100} className="lg:col-span-6">
          <aside className="shape-chamfer-lg bg-[#1C2B24] text-[#FAF8F3] p-7 sm:p-10 space-y-6 shadow-[0_30px_60px_-28px_rgba(28,43,36,0.45)]">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/15 pb-5">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#F28C38]">
                  Akses Evaluasi &amp; Demonstrasi
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
                  Akun Demo Multi-Role (1 Klik)
                </h2>
              </div>
              <span className="shape-diagonal-tab bg-[#CDE7D8] px-3.5 py-1 text-xs font-bold text-[#1C2B24] tabular-nums">
                Pass: civora2027
              </span>
            </div>

            <div className="divide-y divide-white/12">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={loading}
                  onClick={() => submitLogin(acc.email, "civora2027")}
                  className="group w-full text-left py-4 px-3 -mx-3 rounded-2xl hover:bg-white/10 hover:pl-5 transition-all duration-300"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white flex items-center gap-2.5">
                      <span className="shape-diagonal-tab bg-[#F28C38] text-[#1C2B24] px-2.5 py-0.5 text-[10px] font-extrabold uppercase">
                        {acc.roleTag}
                      </span>
                      {acc.label}
                    </span>
                    <span className="text-xs text-[#CDE7D8] inline-flex items-center gap-1">
                      {acc.email}
                      <ArrowRight
                        className="w-3.5 h-3.5 opacity-60 transition-transform duration-300 group-hover:opacity-100 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                  <p className="text-xs text-[#D8E6DD] mt-1.5 leading-relaxed">{acc.desc}</p>
                </button>
              ))}
            </div>
          </aside>
        </RevealStage>
      </main>
    </div>
  );
}
