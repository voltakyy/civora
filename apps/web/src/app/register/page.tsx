"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { KineticButton } from "@/components/ui/primitives";
import { MaskedHeadline, RevealStage } from "@/components/ui/motion";
import { useAuth } from "@/components/providers/AuthProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const filledSteps =
    (fullName.trim().length > 1 ? 1 : 0) +
    (email.includes("@") ? 1 : 0) +
    (password.length >= 6 ? 1 : 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({ full_name: fullName, email, phone, password });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mendaftar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3]">
      <PublicNavbar />

      <main
        id="main-content"
        className="flex-1 civic-page-mount max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-9 items-start"
      >
        <RevealStage variant="arch-unfold" className="lg:col-span-5">
          <aside className="shape-chamfer-lg bg-[#1C2B24] text-[#FAF8F3] p-7 sm:p-9 space-y-6">
            <div className="shape-leaf w-12 h-12 bg-[#1F6F54] text-[#F28C38] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-white leading-snug">
                Satu Akun untuk Bergerak Bersama Lingkungan
              </h2>
              <p className="text-sm text-[#D8E6DD] leading-relaxed">
                Warga, mahasiswa, maupun pengurus komunitas terverifikasi berkolaborasi dari satu akun.
              </p>
            </div>
            <ul className="space-y-3 pt-4 border-t border-white/15 text-xs sm:text-sm text-[#D8E6DD]">
              {[
                "Laporkan masalah lingkungan berpeta + foto dokumentasi",
                "Dukung usulan pembangunan wilayah di CIVORA Voice",
                "Daftar jadi relawan dan catat rekam kontribusi resmi",
              ].map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#F28C38] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 space-y-1.5">
              <div className="flex justify-between text-[11px] text-[#CDE7D8] tabular-nums">
                <span>Kelengkapan Formulir</span>
                <span>{filledSteps}/3 siap</span>
              </div>
              <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#F28C38] transition-all duration-500"
                  style={{ width: `${Math.max(8, (filledSteps / 3) * 100)}%` }}
                />
              </div>
            </div>
          </aside>
        </RevealStage>

        <RevealStage variant="slide-up" delayMs={80} className="lg:col-span-7">
          <section className="shape-arch-soft bg-white border border-[#DCE4DB] p-7 sm:p-11 space-y-6 shadow-[0_24px_55px_-28px_rgba(28,43,36,0.12)]">
            <div className="space-y-1.5 pt-2">
              <div className="text-xs font-bold text-[#1F6F54]">Pendaftaran Akun Sipil</div>
              <MaskedHeadline
                immediate
                text="Daftar Akun Warga & Relawan"
                as="h1"
                className="text-3xl font-extrabold tracking-[-0.025em] text-[#1C2B24]"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="shape-leaf border border-[#A93232]/35 bg-[#FBECEC] px-4 py-3 text-xs font-semibold text-[#A93232]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="reg-name" className="text-xs font-bold text-[#1C2B24] block">
                  Nama Lengkap
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  className="w-full h-12 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm text-[#1C2B24] focus:bg-white transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-email" className="text-xs font-bold text-[#1C2B24] block">
                  Alamat Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.id"
                  className="w-full h-12 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm text-[#1C2B24] focus:bg-white transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-phone" className="text-xs font-bold text-[#1C2B24] block">
                  Nomor Telepon (Opsional)
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812..."
                  className="w-full h-12 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm text-[#1C2B24] focus:bg-white transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-password" className="text-xs font-bold text-[#1C2B24] block">
                  Kata Sandi (minimal 6 karakter)
                </label>
                <input
                  id="reg-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full h-12 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm text-[#1C2B24] focus:bg-white transition-colors"
                />
              </div>

              <KineticButton
                type="submit"
                disabled={loading}
                label={loading ? "Mendaftarkan..." : "Daftar Sekarang"}
                tone="primary"
                size="lg"
                className="w-full"
              />
            </form>

            <p className="text-xs text-center text-[#55685E]">
              Sudah punya akun?{" "}
              <Link href="/login" className="civic-studio-link font-bold text-[#1F6F54]">
                Masuk di sini
              </Link>
            </p>
          </section>
        </RevealStage>
      </main>
    </div>
  );
}
