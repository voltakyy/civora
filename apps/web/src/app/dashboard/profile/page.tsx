"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  HandHeart,
  Megaphone,
  Save,
  ShieldCheck,
} from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { Button } from "@/components/ui/primitives";
import { CountUpValue } from "@/components/ui/motion";
import { apiFetch } from "@/lib/api";
import { formatDateTime, ORG_TYPE_LABELS } from "@/lib/format";
import { Activity, ActivityRegistration, User } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

interface ContributionSummary {
  user: User;
  reports_count: number;
  resolved_reports_count: number;
  proposals_count: number;
  attended_count: number;
  activities_joined: {
    registration: ActivityRegistration;
    activity: Activity;
  }[];
}

export default function ProfilePage() {
  const { memberships, roleMeta, can, refreshSession } = useAuth();
  const [summary, setSummary] = useState<ContributionSummary | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    const res = await apiFetch<ContributionSummary>("/api/v1/users/me/summary");
    setSummary(res.data);
    setFullName(res.data.user.full_name);
    setPhone(res.data.user.phone || "");
    setBio(res.data.user.bio || "");
  }, []);

  useEffect(() => {
    loadSummary().catch(() => {});
  }, [loadSummary]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      await apiFetch("/api/v1/users/me", {
        method: "PATCH",
        body: JSON.stringify({ full_name: fullName, phone, bio }),
      });
      await refreshSession();
      await loadSummary();
      setSavedMsg("Profil berhasil diperbarui.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      title="Profil & Paspor Kontribusi Sipil"
      subtitle="Kelola identitas akun Anda serta pantau rekam jejak kontribusi di ekosistem CIVORA."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Editable Profile (HOMELLO clean spacing) */}
        <form onSubmit={handleSave} className="lg:col-span-5 shape-leaf bg-white border border-[#DCE4DB] p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-[#1C2B24]">Informasi Akun</h2>
          {savedMsg && (
            <div className="rounded-2xl border border-[#1F6F54]/30 bg-[#E9F5EE] px-4 py-3 text-xs font-bold text-[#1F6F54]">
              {savedMsg}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="prof-name" className="text-xs font-bold text-[#1C2B24]">
              Nama Lengkap
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm focus:bg-white"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="prof-email" className="text-xs font-bold text-[#1C2B24]">
              Email
            </label>
            <input
              id="prof-email"
              type="email"
              disabled
              value={summary?.user.email || ""}
              className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#F5F2EA] text-sm text-[#55685E]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="prof-phone" className="text-xs font-bold text-[#1C2B24]">
              Nomor Telepon
            </label>
            <input
              id="prof-phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm focus:bg-white"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="prof-bio" className="text-xs font-bold text-[#1C2B24]">
              Bio / Minat Kontribusi
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-3.5 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm focus:bg-white"
            />
          </div>

          <Button type="submit" className="w-full rounded-full" disabled={saving}>
            <Save className="w-4 h-4" aria-hidden="true" />
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </form>

        {/* Chamfered Dark Civic Contribution Passport with Open Metric Rail */}
        <div className="lg:col-span-7 space-y-8">
          <div className="shape-chamfer-lg bg-[#1C2B24] text-white p-7 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/15">
              <div className="flex items-center gap-2.5">
                <Award className="w-5 h-5 text-[#F28C38]" aria-hidden="true" />
                <h2 className="text-lg font-extrabold text-white">Paspor Kontribusi Sipil</h2>
              </div>
              <span className="shape-dossier-tag bg-[#CDE7D8] pl-3 py-1 text-xs font-bold text-[#1C2B24]">
                Terverifikasi Sistem
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:divide-x sm:divide-white/15 tabular-nums">
              <div className="space-y-1">
                <ClipboardList className="w-4 h-4 text-[#CDE7D8]" aria-hidden="true" />
                <div className="text-3xl font-extrabold text-white">
                  <CountUpValue value={summary?.reports_count ?? 0} />
                </div>
                <div className="text-xs text-[#D8E6DD]">Laporan Diajukan</div>
              </div>
              <div className="space-y-1 sm:pl-5">
                <CheckCircle2 className="w-4 h-4 text-[#F28C38]" aria-hidden="true" />
                <div className="text-3xl font-extrabold text-[#CDE7D8]">
                  <CountUpValue value={summary?.resolved_reports_count ?? 0} />
                </div>
                <div className="text-xs text-[#D8E6DD]">Laporan Tuntas</div>
              </div>
              <div className="space-y-1 sm:pl-5">
                <Megaphone className="w-4 h-4 text-[#CDE7D8]" aria-hidden="true" />
                <div className="text-3xl font-extrabold text-white">
                  <CountUpValue value={summary?.proposals_count ?? 0} />
                </div>
                <div className="text-xs text-[#D8E6DD]">Usulan Voice</div>
              </div>
              <div className="space-y-1 sm:pl-5">
                <HandHeart className="w-4 h-4 text-[#F28C38]" aria-hidden="true" />
                <div className="text-3xl font-extrabold text-[#F28C38]">
                  <CountUpValue value={summary?.attended_count ?? 0} />
                </div>
                <div className="text-xs text-[#D8E6DD]">Kehadiran Aksi</div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="shape-card bg-white border border-[#E2E8F0] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0F172A]">Peran &amp; Kewenangan Aktif</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3FA] text-[#163A70] text-xs font-semibold">
                  {roleMeta.title}
                </span>
              </div>
              <p className="text-xs text-[#475467]">{roleMeta.summary}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {can("manageRbac") && (
                  <Link href="/dashboard/admin" className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#163A70] text-white text-xs font-semibold">
                    Kelola Peran &amp; Akses
                  </Link>
                )}
                <Link href="/login" className="inline-flex items-center px-3.5 py-1.5 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0F172A] text-xs font-semibold">
                  Keluar &amp; Ganti Akun
                </Link>
              </div>
            </div>
            <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2 pb-2 border-b border-[#E2E8F0]">
              <Building2 className="w-4 h-4 text-[#1F6F54]" aria-hidden="true" />
              Keanggotaan Organisasi
            </h3>
            {memberships.length === 0 ? (
              <p className="text-xs sm:text-sm text-[#55685E]">
                Anda belum terhubung dengan organisasi komunitas atau institusi.{" "}
                <Link href="/dashboard/organizations" className="text-[#1F6F54] font-bold underline">
                  Ajukan di sini
                </Link>
                .
              </p>
            ) : (
              <ul className="divide-y divide-[#DCE4DB]">
                {memberships.map((m) => (
                  <li
                    key={m.id}
                    className="civic-ruled-row py-3.5 px-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#1C2B24]">
                        {m.organization?.name}
                      </div>
                      <div className="text-xs text-[#55685E]">
                        {ORG_TYPE_LABELS[m.organization?.type || ""] || m.organization?.type} ·
                        Peran: {m.member_role}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F5EE] px-3 py-0.5 text-xs font-bold text-[#1F6F54]">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      {m.organization?.verification_status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-extrabold text-[#1C2B24] pb-2 border-b border-[#DCE4DB]">
              Riwayat Kegiatan Relawan
            </h3>
            {!summary || summary.activities_joined.length === 0 ? (
              <p className="text-xs sm:text-sm text-[#55685E]">
                Belum ada riwayat partisipasi kegiatan relawan.
              </p>
            ) : (
              <ul className="divide-y divide-[#DCE4DB]">
                {summary.activities_joined.map(({ registration, activity }) => (
                  <li
                    key={registration.id}
                    className="civic-ruled-row py-3.5 px-3 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5">
                      <div className="text-sm font-bold text-[#1C2B24]">{activity.title}</div>
                      <div className="text-xs text-[#55685E] flex items-center gap-2">
                        <span>{activity.organization?.name}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" aria-hidden="true" />
                          {formatDateTime(activity.start_at)}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                        registration.status === "attended"
                          ? "bg-[#E9F5EE] text-[#1F6F54]"
                          : "bg-[#EAF3F5] text-[#1D5B6B]"
                      }`}
                    >
                      {registration.status === "attended" ? "Hadir Terkonfirmasi" : "Terdaftar"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
