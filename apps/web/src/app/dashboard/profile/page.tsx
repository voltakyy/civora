"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Award, Building2, Calendar, CheckCircle2, ClipboardList, HandHeart, Megaphone, Save, ShieldCheck } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { Button } from "@/components/ui/primitives";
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
  const { memberships, refreshSession } = useAuth();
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Editable Profile */}
        <form onSubmit={handleSave} className="lg:col-span-5 civic-card p-6 space-y-4">
          <h2 className="text-base font-bold text-[#153B50]">Informasi Akun</h2>
          {savedMsg && (
            <div className="rounded-xl border border-[#27845B]/40 bg-[#EAF6F0] px-3.5 py-2.5 text-xs font-medium text-[#27845B]">
              {savedMsg}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#172D38]">Nama Lengkap</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#172D38]">Email</label>
            <input
              type="email"
              disabled
              value={summary?.user.email || ""}
              className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] bg-[#F4F6F2] text-sm text-[#586970]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#172D38]">Nomor Telepon</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#172D38]">Bio / Minat Kontribusi</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
          </div>

          <Button type="submit" className="w-full" disabled={saving}>
            <Save className="w-4 h-4" />
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </form>

        {/* Civic Contribution Passport */}
        <div className="lg:col-span-7 space-y-6">
          <div className="civic-shell-outer">
            <div className="civic-shell-inner p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#167D83]" />
                  <h2 className="text-base font-bold text-[#153B50]">Paspor Kontribusi Sipil</h2>
                </div>
                <span className="rounded-full bg-[#E8F4F1] px-2.5 py-0.5 text-[11px] font-semibold text-[#153B50]">
                  Terverifikasi Sistem
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                <div className="rounded-xl bg-[#F4F6F2] p-3.5 border border-[#E2E9E6]">
                  <ClipboardList className="w-4 h-4 text-[#153B50] mb-1" />
                  <div className="text-2xl font-extrabold text-[#153B50]">
                    {summary?.reports_count ?? 0}
                  </div>
                  <div className="text-[11px] text-[#586970]">Laporan Diajukan</div>
                </div>
                <div className="rounded-xl bg-[#F4F6F2] p-3.5 border border-[#E2E9E6]">
                  <CheckCircle2 className="w-4 h-4 text-[#27845B] mb-1" />
                  <div className="text-2xl font-extrabold text-[#27845B]">
                    {summary?.resolved_reports_count ?? 0}
                  </div>
                  <div className="text-[11px] text-[#586970]">Laporan Tuntas</div>
                </div>
                <div className="rounded-xl bg-[#F4F6F2] p-3.5 border border-[#E2E9E6]">
                  <Megaphone className="w-4 h-4 text-[#247BA0] mb-1" />
                  <div className="text-2xl font-extrabold text-[#153B50]">
                    {summary?.proposals_count ?? 0}
                  </div>
                  <div className="text-[11px] text-[#586970]">Usulan Voice</div>
                </div>
                <div className="rounded-xl bg-[#F4F6F2] p-3.5 border border-[#E2E9E6]">
                  <HandHeart className="w-4 h-4 text-[#167D83] mb-1" />
                  <div className="text-2xl font-extrabold text-[#167D83]">
                    {summary?.attended_count ?? 0}
                  </div>
                  <div className="text-[11px] text-[#586970]">Kehadiran Aksi</div>
                </div>
              </div>
            </div>
          </div>

          {/* Organization Memberships */}
          <div className="civic-card p-6 space-y-3">
            <h3 className="text-sm font-bold text-[#153B50] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#167D83]" />
              Keanggotaan Organisasi
            </h3>
            {memberships.length === 0 ? (
              <p className="text-xs text-[#586970]">
                Anda belum terhubung dengan organisasi komunitas atau institusi.{" "}
                <Link href="/dashboard/organizations" className="text-[#167D83] font-semibold underline">
                  Ajukan di sini
                </Link>
                .
              </p>
            ) : (
              <div className="space-y-2">
                {memberships.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-[#E2E9E6] p-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#172D38]">
                        {m.organization?.name}
                      </div>
                      <div className="text-xs text-[#586970]">
                        {ORG_TYPE_LABELS[m.organization?.type || ""] || m.organization?.type} ·
                        Peran: {m.member_role}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4F1] px-2.5 py-0.5 text-[11px] font-semibold text-[#153B50]">
                      <ShieldCheck className="w-3 h-3 text-[#167D83]" />
                      {m.organization?.verification_status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Volunteer History */}
          <div className="civic-card p-6 space-y-3">
            <h3 className="text-sm font-bold text-[#153B50]">Riwayat Kegiatan Relawan</h3>
            {!summary || summary.activities_joined.length === 0 ? (
              <p className="text-xs text-[#586970]">
                Belum ada riwayat partisipasi kegiatan relawan.
              </p>
            ) : (
              <div className="space-y-2.5">
                {summary.activities_joined.map(({ registration, activity }) => (
                  <div
                    key={registration.id}
                    className="rounded-xl border border-[#E2E9E6] p-3.5 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-[#172D38]">{activity.title}</div>
                      <div className="text-xs text-[#586970] flex items-center gap-2">
                        <span>{activity.organization?.name}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDateTime(activity.start_at)}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        registration.status === "attended"
                          ? "bg-[#EAF6F0] text-[#27845B]"
                          : "bg-[#EBF4F8] text-[#247BA0]"
                      }`}
                    >
                      {registration.status === "attended" ? "Hadir Terkonfirmasi" : "Terdaftar"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
