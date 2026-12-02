"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Button } from "@/components/ui/primitives";
import { useAuth } from "@/components/providers/AuthProvider";

const DEMO_ACCOUNTS = [
  {
    label: "Warga & Relawan",
    email: "warga@civora.id",
    desc: "Buat laporan, dukung usulan CIVORA Voice, daftar relawan.",
  },
  {
    label: "Pengurus Komunitas (Verified)",
    email: "komunitas@civora.id",
    desc: "Inisiasi aksi di Action Network & unggah bukti Before/After.",
  },
  {
    label: "Mitra Instansi (Simulasi)",
    email: "dinas@civora.id",
    desc: "Terima eskalasi laporan, perbarui progres, tanggapi usulan.",
  },
  {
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
    <div className="min-h-screen flex flex-col bg-[#F4F6F2]">
      <PublicNavbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 civic-card p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#167D83]">
              <ShieldCheck className="w-4 h-4" />
              Portal Akses Ekosistem CIVORA
            </div>
            <h1 className="text-2xl font-bold text-[#153B50]">Masuk ke Ruang Kerja</h1>
            <p className="text-sm text-[#586970]">
              Kelola laporan, ikuti kegiatan komunitas, atau verifikasi aksi wilayah.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-[#D85C5C]/40 bg-[#FBECEC] px-4 py-3 text-xs font-medium text-[#B53D3D]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#172D38]">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#7B8B92] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.id"
                  className="w-full h-11 pl-9 pr-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#172D38]">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#7B8B92] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 pl-9 pr-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-11" disabled={loading}>
              {loading ? "Memverifikasi sesi..." : "Masuk"}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <p className="text-xs text-center text-[#586970]">
            Belum memiliki akun warga?{" "}
            <Link href="/register" className="font-semibold text-[#167D83] hover:underline">
              Daftar Sekarang
            </Link>
          </p>
        </div>

        {/* Quick Demo Access */}
        <div className="lg:col-span-6 civic-shell-outer">
          <div className="civic-shell-inner p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E9E6] pb-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#167D83]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Akses Evaluasi &amp; Demonstrasi
                </div>
                <h2 className="text-lg font-bold text-[#153B50] mt-0.5">
                  Akun Demo Multi-Role (1 Klik)
                </h2>
              </div>
              <span className="rounded-full bg-[#70B7A5]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#172D38]">
                Pass: civora2027
              </span>
            </div>

            <div className="space-y-2.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={loading}
                  onClick={() => submitLogin(acc.email, "civora2027")}
                  className="w-full text-left rounded-xl border border-[#E2E9E6] bg-[#F9FAF8] hover:border-[#167D83] hover:bg-[#E8F4F1]/60 p-3.5 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#153B50]">{acc.label}</span>
                    <span className="text-xs font-mono text-[#167D83]">{acc.email}</span>
                  </div>
                  <p className="text-xs text-[#586970] mt-1">{acc.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
