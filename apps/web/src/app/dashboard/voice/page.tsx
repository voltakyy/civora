"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Megaphone, PlusCircle } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { Button } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api";
import { PROPOSAL_STATUS_LABELS } from "@/lib/format";
import { Category, Proposal, Region } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

export default function DashboardVoicePage() {
  const { user, memberships } = useAuth();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [createOpen, setCreateOpen] = useState(false);

  const [catId, setCatId] = useState("");
  const [regId, setRegId] = useState("");
  const [title, setTitle] = useState("");
  const [problemContext, setProblemContext] = useState("");
  const [proposedSolution, setProposedSolution] = useState("");
  const [expectedImpact, setExpectedImpact] = useState("");
  const [addressText, setAddressText] = useState("");
  const [saving, setSaving] = useState(false);

  const isReviewer =
    user?.system_role === "admin" ||
    memberships.some(
      (m) => m.organization?.type === "authority" && m.organization.verification_status === "verified"
    );

  const loadAll = useCallback(async () => {
    apiFetch<Proposal[]>("/api/v1/proposals")
      .then((r) => setProposals(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadAll();
    apiFetch<Category[]>("/api/v1/categories?scope=proposal")
      .then((r) => {
        setCategories(r.data);
        if (r.data[0]) setCatId(r.data[0].id);
      })
      .catch(() => {});
    apiFetch<Region[]>("/api/v1/regions")
      .then((r) => {
        setRegions(r.data);
        const d = r.data.find((x) => x.level === "district") || r.data[0];
        if (d) setRegId(d.id);
      })
      .catch(() => {});
  }, [loadAll]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const reg = regions.find((r) => r.id === regId);
      await apiFetch("/api/v1/proposals", {
        method: "POST",
        body: JSON.stringify({
          category_id: catId,
          region_id: regId,
          title,
          problem_context: problemContext,
          proposed_solution: proposedSolution,
          expected_impact: expectedImpact,
          latitude: reg?.center_lat ?? -7.05,
          longitude: reg?.center_lng ?? 110.43,
          address_text: addressText,
        }),
      });
      setCreateOpen(false);
      setTitle("");
      setProblemContext("");
      setProposedSolution("");
      setExpectedImpact("");
      setAddressText("");
      await loadAll();
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    await apiFetch(`/api/v1/proposals/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await loadAll();
  };

  return (
    <DashboardShell
      title="CIVORA Voice — Usulan Pembangunan"
      subtitle="Sampaikan aspirasi pembangunan lingkungan dan pantau hasil evaluasi."
      actions={
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <PlusCircle className="w-4 h-4" />
          Ajukan Usulan Baru
        </Button>
      }
    >
      <div className="space-y-3">
        {proposals.map((p) => (
          <div
            key={p.id}
            className="civic-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-[#E8F4F1] text-[#153B50] px-2.5 py-0.5 font-semibold">
                  {p.category?.name}
                </span>
                <span className="rounded-full border border-[#E2E9E6] px-2.5 py-0.5 font-medium text-[#586970]">
                  {PROPOSAL_STATUS_LABELS[p.status] || p.status}
                </span>
                <span className="text-[#167D83] font-bold tabular-nums">
                  {p.support_count} dukungan
                </span>
              </div>
              <h3 className="text-base font-bold text-[#172D38]">{p.title}</h3>
              <p className="text-xs text-[#586970]">{p.proposed_solution}</p>
            </div>

            {isReviewer && (
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={p.status}
                  onChange={(e) => handleUpdateStatus(p.id, e.target.value)}
                  className="h-9 px-2.5 rounded-lg border border-[#E2E9E6] bg-white text-xs font-medium"
                >
                  <option value="open">Terbuka</option>
                  <option value="under_review">Ditinjau</option>
                  <option value="responded">Ditanggapi Mitra</option>
                  <option value="adopted">Diadopsi Program</option>
                  <option value="archived">Diarsipkan</option>
                </select>
              </div>
            )}
          </div>
        ))}
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Ajukan Usulan Pembangunan (CIVORA Voice)"
        subtitle="Usulan yang jelas memudahkan warga mendukung dan mitra meninjau."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Kategori</label>
              <select
                value={catId}
                onChange={(e) => setCatId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Wilayah</label>
              <select
                value={regId}
                onChange={(e) => setRegId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#172D38]">Judul Usulan</label>
            <input
              type="text"
              required
              minLength={5}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Penambahan Lampu Jalan Tenaga Surya di Gang Melati"
              className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#172D38]">Latar Belakang Masalah</label>
            <textarea
              required
              rows={2}
              value={problemContext}
              onChange={(e) => setProblemContext(e.target.value)}
              className="w-full p-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#172D38]">Solusi yang Diusulkan</label>
            <textarea
              required
              minLength={10}
              rows={3}
              value={proposedSolution}
              onChange={(e) => setProposedSolution(e.target.value)}
              className="w-full p-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Lokasi Usulan</label>
              <input
                type="text"
                required
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Dampak Diharapkan</label>
              <input
                type="text"
                required
                value={expectedImpact}
                onChange={(e) => setExpectedImpact(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={saving}>
            <Megaphone className="w-4 h-4" />
            {saving ? "Mengirim..." : "Publikasikan Usulan"}
          </Button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
