"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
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
    <div className="min-h-screen flex flex-col bg-[#F4F6F2]">
      <PublicNavbar />

      <main className="flex-1 max-w-md w-full mx-auto px-4 py-12">
        <div className="civic-card p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#167D83]">
              <ShieldCheck className="w-4 h-4" />
              Bergabung dengan CIVORA
            </div>
            <h1 className="text-2xl font-bold text-[#153B50]">Daftar Akun Warga &amp; Relawan</h1>
            <p className="text-xs text-[#586970]">
              Satu akun untuk melapor, mendukung usulan pembangunan, menjadi relawan, atau
              mengajukan verifikasi komunitas Anda.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-[#D85C5C]/40 bg-[#FBECEC] px-4 py-3 text-xs font-medium text-[#B53D3D]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Nama Lengkap</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.id"
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Nomor Telepon (Opsional)</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812..."
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Password (min. 6 karakter)</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
              />
            </div>

            <Button type="submit" className="w-full h-11" disabled={loading}>
              {loading ? "Mendaftarkan..." : "Daftar Sekarang"}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <p className="text-xs text-center text-[#586970]">
            Sudah punya akun?{" "}
            <Link href="/login" className="font-semibold text-[#167D83] hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
