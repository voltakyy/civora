"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardCheck, Sparkles } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { ActionabilityBadge, Button, StatusBadge } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api";
import { ACTIONABILITY_LABELS, formatDate, STATUS_LABELS } from "@/lib/format";
import { Actionability, Organization, Report, ReportStatus } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

interface TriageHint {
  actionability: Actionability;
  urgency: string;
  priority_score: number;
  matched_signals: string[];
  disclaimer: string;
}

export default function DashboardReportsPage() {
  const { user, memberships } = useAuth();
  const [tab, setTab] = useState<"mine" | "queue">("mine");
  const [myReports, setMyReports] = useState<Report[]>([]);
  const [allReports, setAllReports] = useState<Report[]>([]);
  const [authorities, setAuthorities] = useState<Organization[]>([]);

  const [editing, setEditing] = useState<Report | null>(null);
  const [allowedNext, setAllowedNext] = useState<ReportStatus[]>([]);
  const [toStatus, setToStatus] = useState<ReportStatus>("verified");
  const [actionability, setActionability] = useState("community_solvable");
  const [assignedOrgId, setAssignedOrgId] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [triageHint, setTriageHint] = useState<TriageHint | null>(null);

  const verifiedAuthority = memberships.find(
    (m) => m.organization?.type === "authority" && m.organization.verification_status === "verified"
  );
  const canModerate = user?.system_role === "admin" || Boolean(verifiedAuthority);

  const loadData = useCallback(async () => {
    apiFetch<Report[]>("/api/v1/reports?mine=true&limit=50")
      .then((r) => setMyReports(r.data))
      .catch(() => {});
    if (canModerate) {
      apiFetch<Report[]>("/api/v1/reports?limit=50")
        .then((r) => setAllReports(r.data))
        .catch(() => {});
      apiFetch<Organization[]>("/api/v1/organizations?type=authority&verification_status=verified")
        .then((r) => setAuthorities(r.data))
        .catch(() => {});
    }
  }, [canModerate]);

  useEffect(() => {
    if (canModerate) setTab("queue");
    loadData();
  }, [canModerate, loadData]);

  const openTransition = async (rep: Report) => {
    setError(null);
    setTriageHint(null);
    const res = await apiFetch<{ allowed_next: ReportStatus[] }>(`/api/v1/reports/${rep.id}`);
    const nexts = res.data.allowed_next || [];
    setEditing(rep);
    setAllowedNext(nexts);
    setToStatus(nexts[0] || rep.status);
    setActionability(rep.actionability === "unclassified" ? "community_solvable" : rep.actionability);
    setAssignedOrgId(rep.assigned_org_id || authorities[0]?.id || "");
    setNote("");
    apiFetch<TriageHint>("/api/v1/reports/triage/suggest", {
      method: "POST",
      body: JSON.stringify({ title: rep.title, description: rep.description }),
    })
      .then((t) => setTriageHint(t.data))
      .catch(() => {});
  };

  const handleTransition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    setSaving(true);
    try {
      await apiFetch(`/api/v1/reports/${editing.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          to_status: toStatus,
          actionability,
          assigned_org_id: toStatus === "forwarded_to_authority" ? assignedOrgId : null,
          actor_org_id: verifiedAuthority?.organization_id || null,
          note,
        }),
      });
      setEditing(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui status");
    } finally {
      setSaving(false);
    }
  };

  const list = tab === "queue" && canModerate ? allReports : myReports;

  return (
    <DashboardShell
      title="Kelola & Verifikasi Laporan"
      subtitle="Lacak laporan Anda atau tinjau serta klasifikasikan antrean laporan masuk."
    >
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={tab === "mine" ? "secondary" : "outline"}
          onClick={() => setTab("mine")}
        >
          Laporan Saya ({myReports.length})
        </Button>
        {canModerate && (
          <Button
            size="sm"
            variant={tab === "queue" ? "secondary" : "outline"}
            onClick={() => setTab("queue")}
          >
            <ClipboardCheck className="w-4 h-4" />
            Antrean Verifikasi &amp; Tindak Lanjut ({allReports.length})
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {list.length === 0 ? (
          <div className="civic-card p-8 text-center text-sm text-[#586970]">
            Belum ada data laporan pada tab ini.
          </div>
        ) : (
          list.map((rep) => (
            <div
              key={rep.id}
              className="civic-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#167D83] tabular-nums">
                    {rep.tracking_code}
                  </span>
                  <StatusBadge status={rep.status} />
                  <ActionabilityBadge actionability={rep.actionability} />
                </div>
                <Link
                  href={`/issues/${rep.id}`}
                  className="text-base font-bold text-[#172D38] hover:text-[#167D83] block truncate"
                >
                  {rep.title}
                </Link>
                <div className="text-xs text-[#586970]">
                  {rep.address_text} · {formatDate(rep.created_at)}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link href={`/issues/${rep.id}`}>
                  <Button size="sm" variant="outline">
                    Detail <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
                {canModerate && rep.status !== "resolved" && (
                  <Button size="sm" variant="primary" onClick={() => openTransition(rep)}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Update Status
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Perbarui Status: ${editing?.tracking_code || ""}`}
        subtitle={editing?.title}
      >
        {editing && (
          <form onSubmit={handleTransition} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-[#D85C5C]/40 bg-[#FBECEC] px-3.5 py-2.5 text-xs text-[#B53D3D]">
                {error}
              </div>
            )}

            {triageHint && (
              <div className="rounded-xl border border-[#70B7A5]/60 bg-[#E8F4F1]/75 p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#153B50] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#167D83]" />
                    Rekomendasi Triage Sistem (Alat Bantu)
                  </span>
                  <span className="font-bold text-[#153B50] tabular-nums">
                    Skor {triageHint.priority_score}/100
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span>Saran jalur:</span>
                  <strong>{ACTIONABILITY_LABELS[triageHint.actionability]}</strong>
                  <button
                    type="button"
                    onClick={() => setActionability(triageHint.actionability)}
                    className="text-[#167D83] font-semibold underline cursor-pointer"
                  >
                    Terapkan
                  </button>
                </div>
                <p className="text-[11px] text-[#586970]">{triageHint.disclaimer}</p>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#172D38]">Status Berikutnya</label>
              <select
                value={toStatus}
                onChange={(e) => setToStatus(e.target.value as ReportStatus)}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
              >
                {allowedNext.map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st] || st}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#172D38]">
                Klasifikasi Jalur Penyelesaian (Actionability)
              </label>
              <select
                value={actionability}
                onChange={(e) => setActionability(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
              >
                <option value="community_solvable">
                  Aksi Komunitas (Tampil di Action Network)
                </option>
                <option value="hybrid">
                  Kolaborasi Hybrid (Komunitas + Instansi)
                </option>
                <option value="authority_only">
                  Khusus Kewenangan Instansi (Teknis/Infrastruktur Berat)
                </option>
              </select>
            </div>

            {toStatus === "forwarded_to_authority" && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#172D38]">
                  Instansi Mitra Terverifikasi
                </label>
                <select
                  required
                  value={assignedOrgId}
                  onChange={(e) => setAssignedOrgId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
                >
                  {authorities.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#172D38]">
                Catatan Audit Trail (Wajib, tampil di Transparansi Publik)
              </label>
              <textarea
                required
                minLength={4}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Tuliskan hasil verifikasi atau tindak lanjut yang dilakukan..."
                className="w-full p-3 rounded-xl border border-[#E2E9E6] text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                Batal
              </Button>
              <Button type="submit" disabled={saving || allowedNext.length === 0}>
                {saving ? "Menyimpan..." : "Simpan & Catat Log"}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </DashboardShell>
  );
}
