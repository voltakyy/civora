"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Megaphone, PlusCircle } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { CivicMap } from "@/components/civora/CivicMap";
import { Button } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api";
import { PROPOSAL_STATUS_LABELS } from "@/lib/format";
import { Category, Proposal, Region } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

export default function DashboardVoicePage() {
  const { can } = useAuth();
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
  const [pinLat, setPinLat] = useState(-7.0545);
  const [pinLng, setPinLng] = useState(110.4382);
  const [saving, setSaving] = useState(false);

  const isReviewer = can("verifyReportStatus");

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
      await apiFetch("/api/v1/proposals", {
        method: "POST",
        body: JSON.stringify({
          category_id: catId,
          region_id: regId,
          title,
          problem_context: problemContext,
          proposed_solution: proposedSolution,
          expected_impact: expectedImpact,
          latitude: pinLat,
          longitude: pinLng,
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
      title="CIVORA Voice: Usulan Pembangunan"
      subtitle="Ajukan gagasan lingkungan dan pantau status evaluasi mitra."
      actions={
        can("createReport") ? (
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            Ajukan Usulan Baru
          </Button>
        ) : undefined
      }
    >
      <ul className="border-t border-[#DCE4DB] divide-y divide-[#DCE4DB]">
        {proposals.map((p, idx) => (
          <li
            key={p.id}
            className="civic-ruled-row py-4 px-3 sm:px-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="shape-dossier-tag bg-[#1C2B24] text-[#F28C38] pl-2.5 py-0.5 font-extrabold tabular-nums">
                  #{String(idx + 1).padStart(2, "0")}
                </span>
                <span className="shape-badge-leaf bg-[#CDE7D8] text-[#1C2B24] px-3 py-0.5 font-bold">
                  {p.category?.name}
                </span>
                <span className="shape-badge-leaf border border-[#DCE4DB] bg-white px-3 py-0.5 font-semibold text-[#43544B]">
                  {PROPOSAL_STATUS_LABELS[p.status] || p.status}
                </span>
                <span className="text-[#1F6F54] font-bold tabular-nums">
                  {p.support_count} dukungan
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#1C2B24]">{p.title}</h2>
              <p className="text-xs sm:text-sm text-[#43544B] line-clamp-1">{p.proposed_solution}</p>
            </div>

            {isReviewer && (
              <div className="flex items-center gap-2 shrink-0">
                <select
                  aria-label={`Ubah status usulan ${p.title}`}
                  value={p.status}
                  onChange={(e) => handleUpdateStatus(p.id, e.target.value)}
                  className="shape-input-studio h-10 px-3.5 border border-[#6D8276]/55 bg-white text-xs font-semibold text-[#1C2B24]"
                >
                  <option value="open">Terbuka</option>
                  <option value="under_review">Ditinjau</option>
                  <option value="responded">Ditanggapi Mitra</option>
                  <option value="adopted">Diadopsi Program</option>
                  <option value="archived">Diarsipkan</option>
                </select>
              </div>
            )}
          </li>
        ))}
      </ul>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Ajukan Usulan Pembangunan (CIVORA Voice)"
        subtitle="Usulan yang jelas memudahkan warga mendukung dan mitra meninjau."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="v-cat" className="text-xs font-bold text-[#1C2B24]">
                Kategori
              </label>
              <select
                id="v-cat"
                value={catId}
                onChange={(e) => setCatId(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="v-reg" className="text-xs font-bold text-[#1C2B24]">
                Wilayah
              </label>
              <select
                id="v-reg"
                value={regId}
                onChange={(e) => setRegId(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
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
            <label htmlFor="v-title" className="text-xs font-bold text-[#1C2B24]">
              Judul Usulan
            </label>
            <input
              id="v-title"
              type="text"
              required
              minLength={5}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Penambahan Lampu Jalan Tenaga Surya di Gang Melati"
              className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="v-context" className="text-xs font-bold text-[#1C2B24]">
              Latar Belakang Masalah
            </label>
            <textarea
              id="v-context"
              required
              rows={2}
              value={problemContext}
              onChange={(e) => setProblemContext(e.target.value)}
              className="w-full p-3.5 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="v-sol" className="text-xs font-bold text-[#1C2B24]">
              Solusi yang Diusulkan
            </label>
            <textarea
              id="v-sol"
              required
              minLength={10}
              rows={3}
              value={proposedSolution}
              onChange={(e) => setProposedSolution(e.target.value)}
              className="w-full p-3.5 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="v-addr" className="text-xs font-bold text-[#1C2B24]">
                Lokasi Usulan
              </label>
              <input
                id="v-addr"
                type="text"
                required
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="v-impact" className="text-xs font-bold text-[#1C2B24]">
                Dampak Diharapkan
              </label>
              <input
                id="v-impact"
                type="text"
                required
                value={expectedImpact}
                onChange={(e) => setExpectedImpact(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#0F172A]">Pin Lokasi Sasaran Usulan (Peta Semarang)</span>
              <span className="text-[#475467] tabular-nums">
                {pinLat.toFixed(4)}, {pinLng.toFixed(4)}
              </span>
            </div>
            <div className="rounded-[12px] overflow-hidden border border-[#E2E8F0]">
              <CivicMap
                markers={[]}
                center={[pinLat, pinLng]}
                zoom={13}
                heightClass="h-48"
                pickerMode
                selectedPos={{ lat: pinLat, lng: pinLng }}
                onPickLocation={(lat: number, lng: number) => {
                  setPinLat(lat);
                  setPinLng(lng);
                }}
              />
            </div>
          </div>

          <Button type="submit" className="w-full rounded-full" disabled={saving}>
            <Megaphone className="w-4 h-4" aria-hidden="true" />
            {saving ? "Mengirim..." : "Publikasikan Usulan"}
          </Button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
