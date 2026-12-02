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
      subtitle="Daftarkan komunitas, kampus, atau instansi mitra. Admin memverifikasi kredensial sebelum akses aksi dibuka."
      actions={
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <PlusCircle className="w-4 h-4" />
          Daftarkan Organisasi
        </Button>
      }
    >
      <div className="space-y-3">
        {orgs.map((org) => (
          <div
            key={org.id}
            className="civic-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#167D83]">
                  <Building2 className="w-3.5 h-3.5" />
                  {ORG_TYPE_LABELS[org.type] || org.type}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    org.verification_status === "verified"
                      ? "bg-[#EAF6F0] text-[#27845B]"
                      : org.verification_status === "rejected"
                      ? "bg-[#FBECEC] text-[#B53D3D]"
                      : "bg-[#FDF5E7] text-[#9A6212]"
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

              <h3 className="text-base font-bold text-[#172D38]">{org.name}</h3>
              <p className="text-xs text-[#586970] max-w-2xl">{org.description}</p>
              {org.verification_note && (
                <div className="text-[11px] text-[#7B8B92]">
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
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Setujui
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleVerify(org.id, "rejected")}
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Tolak
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Ajukan Pendaftaran Organisasi"
        subtitle="Setelah disetujui Admin, akun Anda otomatis menjadi pengurus terverifikasi."
      >
        <form onSubmit={handleCreateOrg} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#172D38]">Nama Organisasi</label>
            <input
              type="text"
              required
              minLength={3}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Komunitas Peduli Lingkungan Tembalang"
              className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Tipe Organisasi</label>
              <select
                value={type}
                onChange={(e) =>
                  setType(e.target.value as "community" | "educational" | "authority")
                }
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
              >
                <option value="community">Komunitas Warga / Sosial</option>
                <option value="educational">Institusi Pendidikan / UKM</option>
                <option value="authority">Instansi Mitra (Butuh Kemitraan)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Wilayah Fokus</label>
              <select
                value={regionId}
                onChange={(e) => setRegionId(e.target.value)}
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
            <label className="text-xs font-semibold text-[#172D38]">Email Kontak Resmi</label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="kontak@komunitas.org"
              className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#172D38]">Deskripsi &amp; Fokus Aksi</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
          </div>
          <Button type="submit" className="w-full" disabled={saving}>
            <ShieldCheck className="w-4 h-4" />
            {saving ? "Mengirim Pengajuan..." : "Ajukan Verifikasi"}
          </Button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
