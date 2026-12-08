"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardCheck, Compass } from "lucide-react";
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
      subtitle="Pantau laporan pribadi atau verifikasi laporan warga masuk."
    >
      <div
        role="tablist"
        aria-label="Filter tampilan daftar laporan"
        className="flex flex-wrap gap-2 border-b border-[#DCE4DB] pb-3.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "mine"}
          onClick={() => setTab("mine")}
          className={`shape-stepped-tab px-5 min-h-10 text-xs sm:text-sm font-semibold transition-all ${
            tab === "mine" ? "bg-[#1C2B24] border-[#1C2B24] text-[#F28C38] font-bold" : "bg-white text-[#43544B] hover:bg-[#E9F5EE]"
          }`}
        >
          Laporan Saya ({myReports.length})
        </button>
        {canModerate && (
          <button
            type="button"
            role="tab"
            aria-selected={tab === "queue"}
            onClick={() => setTab("queue")}
            className={`shape-stepped-tab inline-flex items-center gap-1.5 px-5 min-h-10 text-xs sm:text-sm font-semibold transition-all ${
              tab === "queue" ? "bg-[#1C2B24] border-[#1C2B24] text-[#F28C38] font-bold" : "bg-white text-[#43544B] hover:bg-[#E9F5EE]"
            }`}
          >
            <ClipboardCheck className="w-4 h-4 text-[#F28C38]" aria-hidden="true" />
            Antrean Verifikasi ({allReports.length})
          </button>
        )}
      </div>

      <div>
        {list.length === 0 ? (
          <div className="shape-leaf bg-white border border-[#DCE4DB] p-10 text-center text-sm text-[#55685E]">
            Belum ada data laporan pada tab ini.
          </div>
        ) : (
          <ul className="border-t border-[#DCE4DB] divide-y divide-[#DCE4DB]">
            {list.map((rep) => (
              <li
                key={rep.id}
                className="civic-ruled-row py-4 px-3 sm:px-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="shape-dossier-tag bg-[#1C2B24] pl-2.5 py-0.5 text-xs font-bold text-[#F28C38] font-mono tabular-nums">
                      {rep.tracking_code}
                    </span>
                    <StatusBadge status={rep.status} />
                    <ActionabilityBadge actionability={rep.actionability} />
                  </div>
                  <Link
                    href={`/issues/${rep.id}`}
                    className="text-base font-extrabold text-[#1C2B24] hover:text-[#1F6F54] block truncate transition-colors"
                  >
                    {rep.title}
                  </Link>
                  <div className="text-xs text-[#55685E] tabular-nums">
                    {rep.address_text} · {formatDate(rep.created_at)}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link href={`/issues/${rep.id}`}>
                    <Button size="sm" variant="outline" className="rounded-full">
                      Detail <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Button>
                  </Link>
                  {canModerate && rep.status !== "resolved" && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => openTransition(rep)}
                      className="rounded-full"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Update Status
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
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
              <div
                role="alert"
                className="rounded-2xl border border-[#A93232]/35 bg-[#FBECEC] px-4 py-3 text-xs font-semibold text-[#A93232]"
              >
                {error}
              </div>
            )}

            {triageHint && (
              <div className="rounded-2xl border border-[#1F6F54]/25 bg-[#E9F5EE] p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1C2B24] flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-[#1F6F54]" aria-hidden="true" />
                    Rekomendasi Triage Sistem (Alat Bantu)
                  </span>
                  <span className="font-bold text-[#1C2B24] tabular-nums">
                    Skor {triageHint.priority_score}/100
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span>Saran jalur:</span>
                  <strong>{ACTIONABILITY_LABELS[triageHint.actionability]}</strong>
                  <button
                    type="button"
                    onClick={() => setActionability(triageHint.actionability)}
                    className="text-[#1F6F54] font-bold underline"
                  >
                    Terapkan
                  </button>
                </div>
                <p className="text-[11px] text-[#55685E]">{triageHint.disclaimer}</p>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="mod-next-status" className="text-xs font-bold text-[#1C2B24] block">
                Status Berikutnya
              </label>
              <select
                id="mod-next-status"
                value={toStatus}
                onChange={(e) => setToStatus(e.target.value as ReportStatus)}
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              >
                {allowedNext.map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st] || st}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mod-actionability" className="text-xs font-bold text-[#1C2B24] block">
                Klasifikasi Jalur Penyelesaian
              </label>
              <select
                id="mod-actionability"
                value={actionability}
                onChange={(e) => setActionability(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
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
                <label htmlFor="mod-org" className="text-xs font-bold text-[#1C2B24] block">
                  Instansi Mitra Terverifikasi
                </label>
                <select
                  id="mod-org"
                  required
                  value={assignedOrgId}
                  onChange={(e) => setAssignedOrgId(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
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
              <label htmlFor="mod-note" className="text-xs font-bold text-[#1C2B24] block">
                Catatan Audit Trail (Wajib, tampil di Transparansi Publik)
              </label>
              <textarea
                id="mod-note"
                required
                minLength={4}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Tuliskan hasil verifikasi atau tindak lanjut yang dilakukan..."
                className="w-full p-3.5 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)} className="rounded-full">
                Batal
              </Button>
              <Button type="submit" disabled={saving || allowedNext.length === 0} className="rounded-full">
                {saving ? "Menyimpan..." : "Simpan & Catat Log"}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </DashboardShell>
  );
}
