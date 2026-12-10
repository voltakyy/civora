"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Button } from "@/components/ui/primitives";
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
    <div className="min-h-screen flex flex-col bg-[#F6F8FB]">
      <PublicNavbar />

      <main
        id="main-content"
        className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <aside className="lg:col-span-5 rounded-[14px] bg-[#0F2442] text-white p-7 sm:p-8 space-y-6">
          <div className="w-11 h-11 rounded-[10px] bg-white/10 text-[#93C5FD] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-white leading-snug">
              Satu Akun untuk Bergerak Bersama
            </h2>
            <p className="text-xs sm:text-sm text-[#CBD5E1]">
              Lapor isu berpeta, dukung usulan warga, dan ikut kegiatan relawan Semarang.
            </p>
          </div>
          <ul className="space-y-2.5 pt-3 border-t border-white/15 text-xs text-[#E2E8F0]">
            {[
              "Lapor masalah berpeta plus cek duplikat 400m",
              "Vote usulan pembangunan CIVORA Voice",
              "Daftar relawan dan pantau jam kontribusi",
            ].map((b) => (
              <li key={b} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#5EEAD4] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2 space-y-1.5">
            <div className="flex justify-between text-[11px] text-[#CBD5E1] tabular-nums">
              <span>Kelengkapan Formulir</span>
              <span>{filledSteps}/3 siap</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#5EEAD4] transition-all duration-300"
                style={{ width: `${Math.max(8, (filledSteps / 3) * 100)}%` }}
              />
            </div>
          </div>
        </aside>

        <section className="lg:col-span-7 rounded-[14px] bg-white border border-[#E8EDF3] p-7 sm:p-10 space-y-6">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#163A70]">Pendaftaran Akun Sipil</div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#0F172A]">
              Daftar Akun Warga &amp; Relawan
            </h1>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#B42318]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="reg-name" className="text-xs font-semibold text-[#0F172A] block">
                Nama Lengkap
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="w-full h-11 px-3.5 rounded-[8px] border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="text-xs font-semibold text-[#0F172A] block">
                Alamat Email
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.id"
                className="w-full h-11 px-3.5 rounded-[8px] border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-phone" className="text-xs font-semibold text-[#0F172A] block">
                Nomor Telepon (Opsional)
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812..."
                className="w-full h-11 px-3.5 rounded-[8px] border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-password" className="text-xs font-semibold text-[#0F172A] block">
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
                className="w-full h-11 px-3.5 rounded-[8px] border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
              />
            </div>

            <Button type="submit" disabled={loading} variant="primary" size="lg" className="w-full">
              {loading ? "Mendaftarkan..." : "Daftar Sekarang"}
            </Button>
          </form>

          <p className="text-xs text-center text-[#64748B]">
            Sudah punya akun?{" "}
            <Link href="/login" className="font-semibold text-[#163A70] hover:underline">
              Masuk di sini
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
