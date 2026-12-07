"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Building2, CheckCircle2, PlusCircle, ShieldCheck, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { Button, SimulationBadge } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api";
import { ORG_TYPE_LABELS } from "@/lib/format";
import { Organization, Region } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

export default function DashboardOrganizationsPage() {
  const { user, refreshSession } = useAuth();
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [createOpen, setCreateOpen] = useState(false);

  const [name, setName] = useState("");
  const [type, setType] = useState<"community" | "educational" | "authority">("community");
  const [regionId, setRegionId] = useState("");
  const [description, setDescription] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    apiFetch<Organization[]>("/api/v1/organizations")
      .then((r) => setOrgs(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadAll();
    apiFetch<Region[]>("/api/v1/regions")
      .then((r) => {
        setRegions(r.data);
        if (r.data[0]) setRegionId(r.data[0].id);
      })
      .catch(() => {});
  }, [loadAll]);

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/api/v1/organizations", {
        method: "POST",
        body: JSON.stringify({
          name,
          type,
          region_id: regionId || null,
          description,
          contact_email: contactEmail,
        }),
      });
      setCreateOpen(false);
      setName("");
      setDescription("");
      setContactEmail("");
      await refreshSession();
      await loadAll();
    } finally {
      setSaving(false);
    }
  };

  const handleVerify = async (id: string, status: "verified" | "rejected") => {
    const note =
      status === "verified"
        ? "Diverifikasi oleh Administrator CIVORA."
        : "Dokumen kelengkapan organisasi belum memenuhi syarat.";
    await apiFetch(`/api/v1/organizations/${id}/verify`, {
      method: "PATCH",
      body: JSON.stringify({
        verification_status: status,
        verification_note: note,
      }),
    });
    await loadAll();
  };

  return (
    <DashboardShell
      title="Organisasi & Verifikasi Mitra"
      subtitle="Daftarkan komunitas, kampus, atau instansi mitra. Administrator memverifikasi kredensial sebelum akses aksi dibuka."
      actions={
        <Button size="sm" onClick={() => setCreateOpen(true)} className="rounded-full">
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          Daftarkan Organisasi
        </Button>
      }
    >
      <ul className="border-t border-[#DCE4DB] divide-y divide-[#DCE4DB]">
        {orgs.map((org) => (
          <li
            key={org.id}
            className="civic-ruled-row py-6 px-3 sm:px-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1F6F54]">
                  <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {ORG_TYPE_LABELS[org.type] || org.type}
                </span>
                <span
                  className={`shape-diagonal-tab px-3 py-0.5 text-xs font-bold ${
                    org.verification_status === "verified"
                      ? "bg-[#1F6F54] text-white"
                      : org.verification_status === "rejected"
                      ? "bg-[#FBECEC] text-[#A93232]"
                      : "bg-[#F28C38] text-[#1C2B24]"
                  }`}
                >
                  {org.verification_status === "verified"
                    ? "Terverifikasi"
                    : org.verification_status === "rejected"
                    ? "Ditolak"
                    : "Menunggu Verifikasi"}
                </span>
                <SimulationBadge isSimulated={org.is_simulated} />
              </div>

              <h2 className="text-lg font-extrabold text-[#1C2B24]">{org.name}</h2>
              <p className="text-xs sm:text-sm text-[#43544B] max-w-2xl">{org.description}</p>
              {org.verification_note && (
                <div className="text-xs text-[#55685E]">
                  Catatan verifikasi: {org.verification_note}
                </div>
              )}
            </div>

            {user?.system_role === "admin" && org.verification_status === "pending" && (
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => handleVerify(org.id, "verified")}
                  className="rounded-full"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Setujui
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleVerify(org.id, "rejected")}
                  className="rounded-full"
                >
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Tolak
                </Button>
              </div>
            )}
          </li>
        ))}
      </ul>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Ajukan Pendaftaran Organisasi"
        subtitle="Setelah disetujui Admin, akun Anda otomatis menjadi pengurus terverifikasi."
      >
        <form onSubmit={handleCreateOrg} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="org-name" className="text-xs font-bold text-[#1C2B24]">
              Nama Organisasi
            </label>
            <input
              id="org-name"
              type="text"
              required
              minLength={3}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Komunitas Peduli Lingkungan Tembalang"
              className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="org-type" className="text-xs font-bold text-[#1C2B24]">
                Tipe Organisasi
              </label>
              <select
                id="org-type"
                value={type}
                onChange={(e) =>
                  setType(e.target.value as "community" | "educational" | "authority")
                }
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              >
                <option value="community">Komunitas Warga / Sosial</option>
                <option value="educational">Institusi Pendidikan / UKM</option>
                <option value="authority">Instansi Mitra (Butuh Kemitraan)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="org-reg" className="text-xs font-bold text-[#1C2B24]">
                Wilayah Fokus
              </label>
              <select
                id="org-reg"
                value={regionId}
                onChange={(e) => setRegionId(e.target.value)}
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
            <label htmlFor="org-email" className="text-xs font-bold text-[#1C2B24]">
              Email Kontak Resmi
            </label>
            <input
              id="org-email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="kontak@komunitas.org"
              className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="org-desc" className="text-xs font-bold text-[#1C2B24]">
              Deskripsi &amp; Fokus Aksi
            </label>
            <textarea
              id="org-desc"
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3.5 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
            />
          </div>
          <Button type="submit" className="w-full rounded-full" disabled={saving}>
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            {saving ? "Mengirim Pengajuan..." : "Ajukan Verifikasi"}
          </Button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
