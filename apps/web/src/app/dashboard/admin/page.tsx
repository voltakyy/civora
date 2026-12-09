"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BookOpen, History, PlusCircle, ShieldAlert, ShieldCheck, Tags, Users } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { Button, cn } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import {
  CIVORA_ROLES,
  CivoraRoleId,
  RBAC_CAPABILITIES,
  RbacAuditEntry,
  RbacCapabilityKey,
  appendRbacAuditLog,
  loadRbacAuditLog,
  saveRbacMatrix,
} from "@/lib/rbac";
import { Category, Region, User } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

interface AdminUserRow extends User {
  reports_count: number;
  volunteer_count: number;
}

interface AdminCategoryRow extends Category {
  is_active: boolean;
}

interface AuditLogRow {
  id: string;
  actor_user_id: string;
  actor_name: string;
  actor_email: string;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata_json: string;
  created_at: string;
}

export default function AdminGovernancePage() {
  const { user, rbacMatrix } = useAuth();
  const [tab, setTab] = useState<"rbac" | "users" | "categories" | "services" | "audit">("rbac");
  const [rbacAudit, setRbacAudit] = useState<RbacAuditEntry[]>([]);

  useEffect(() => {
    setRbacAudit(loadRbacAuditLog());
  }, []);

  const handleToggleRbac = (roleKey: CivoraRoleId, capKey: RbacCapabilityKey, nextVal: boolean) => {
    if (roleKey === "admin" && capKey === "manageRbac") return;
    const nextMatrix = {
      ...rbacMatrix,
      [roleKey]: {
        ...rbacMatrix[roleKey],
        [capKey]: nextVal,
      },
    };
    saveRbacMatrix(nextMatrix);
    appendRbacAuditLog(
      `${user?.full_name || "Admin Kota"} (Admin Kota)`,
      `Ubah izin ${capKey} untuk peran ${roleKey} -> ${nextVal ? "Aktif" : "Nonaktif"}`,
      "Diizinkan"
    );
    setRbacAudit(loadRbacAuditLog());
    setNotice(`Kewenangan ${capKey} untuk ${roleKey} diperbarui.`);
  };

  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [categories, setCategories] = useState<AdminCategoryRow[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const [catName, setCatName] = useState("");
  const [catScope, setCatScope] = useState("report");

  const [svcCatId, setSvcCatId] = useState("");
  const [svcRegId, setSvcRegId] = useState("");
  const [svcName, setSvcName] = useState("");
  const [svcAgency, setSvcAgency] = useState("");
  const [svcSummary, setSvcSummary] = useState("");
  const [svcReqs, setSvcReqs] = useState("");
  const [svcProcs, setSvcProcs] = useState("");
  const [svcHours, setSvcHours] = useState("Senin sampai Jumat 08.00 sampai 15.00 WIB");
  const [svcAddress, setSvcAddress] = useState("");
  const [svcContact, setSvcContact] = useState("");
  const [svcSource, setSvcSource] = useState("");

  const loadAll = useCallback(async () => {
    if (user?.system_role !== "admin") return;
    apiFetch<AdminUserRow[]>("/api/v1/admin/users")
      .then((r) => setUsers(r.data))
      .catch(() => {});
    apiFetch<AdminCategoryRow[]>("/api/v1/admin/categories")
      .then((r) => {
        setCategories(r.data);
        const firstSvc = r.data.find((c) => c.scope === "service");
        if (firstSvc && !svcCatId) setSvcCatId(firstSvc.id);
      })
      .catch(() => {});
    apiFetch<Region[]>("/api/v1/regions")
      .then((r) => {
        setRegions(r.data);
        if (r.data[0] && !svcRegId) setSvcRegId(r.data[0].id);
      })
      .catch(() => {});
    apiFetch<AuditLogRow[]>("/api/v1/admin/audit-logs")
      .then((r) => setAuditLogs(r.data))
      .catch(() => {});
  }, [user, svcCatId, svcRegId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  if (user && user.system_role !== "admin") {
    return (
      <DashboardShell title="Panel Admin" subtitle="Akses terbatas untuk Administrator platform.">
        <div className="civic-cushion p-10 text-center space-y-2">
          <ShieldAlert className="w-8 h-8 text-[#A93232] mx-auto" aria-hidden="true" />
          <div className="text-base font-bold text-[#1C2B24]">Akses Ditolak</div>
          <p className="text-sm text-[#55685E]">
            Halaman ini hanya tersedia untuk akun dengan peran Administrator.
          </p>
        </div>
      </DashboardShell>
    );
  }

  const toggleUserActive = async (target: AdminUserRow) => {
    await apiFetch(`/api/v1/admin/users/${target.id}`, {
      method: "PATCH",
      body: JSON.stringify({ is_active: !target.is_active }),
    });
    setNotice(`Status akun ${target.full_name} diperbarui.`);
    await loadAll();
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch("/api/v1/admin/categories", {
      method: "POST",
      body: JSON.stringify({ name: catName, scope: catScope }),
    });
    setCatName("");
    setNotice("Kategori baru ditambahkan.");
    await loadAll();
  };

  const toggleCategory = async (cat: AdminCategoryRow) => {
    await apiFetch(`/api/v1/admin/categories/${cat.id}`, {
      method: "PATCH",
      body: JSON.stringify({ is_active: !cat.is_active }),
    });
    await loadAll();
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    const reqList = svcReqs
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const procList = svcProcs
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const reg = regions.find((r) => r.id === svcRegId);
    await apiFetch("/api/v1/services", {
      method: "POST",
      body: JSON.stringify({
        category_id: svcCatId,
        region_id: svcRegId,
        name: svcName,
        agency_name: svcAgency,
        summary: svcSummary,
        requirements_json: JSON.stringify(reqList),
        procedures_json: JSON.stringify(procList),
        operating_hours: svcHours,
        address_text: svcAddress,
        latitude: reg?.center_lat ?? -7.0,
        longitude: reg?.center_lng ?? 110.42,
        official_contact: svcContact,
        source_name: svcSource,
      }),
    });
    setSvcName("");
    setSvcAgency("");
    setSvcSummary("");
    setSvcReqs("");
    setSvcProcs("");
    setSvcAddress("");
    setSvcContact("");
    setSvcSource("");
    setNotice("Layanan publik baru berhasil ditambahkan ke direktori CIVORA Service.");
  };

  return (
    <DashboardShell
      title="Panel Tata Kelola Administrator"
      subtitle="Kelola pengguna, taksonomi kategori, kurasi layanan publik, dan audit log sistem."
    >
      {notice && (
        <div className="rounded-2xl border border-[#1F6F54]/30 bg-[#E9F5EE] px-5 py-3 text-xs font-semibold text-[#1C2B24] flex items-center justify-between gap-3">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="underline font-bold text-[#1F6F54]"
          >
            Tutup
          </button>
        </div>
      )}

      <div
        role="tablist"
        aria-label="Bagian tata kelola admin"
        className="flex flex-wrap gap-6 border-b border-[#E2E8F0]"
      >
        {[
          { id: "rbac" as const, label: "Matriks Peran (RBAC)", icon: ShieldCheck },
          { id: "users" as const, label: `Pengguna (${users.length})`, icon: Users },
          { id: "categories" as const, label: `Kategori (${categories.length})`, icon: Tags },
          { id: "services" as const, label: "Tambah Layanan", icon: BookOpen },
          { id: "audit" as const, label: `Log Audit (${auditLogs.length})`, icon: History },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={cn(
                "border-b-2 inline-flex items-center gap-1.5 px-1 py-3 text-xs sm:text-sm transition-colors",
                active
                  ? "border-[#163A70] text-[#0F172A] font-bold"
                  : "border-transparent text-[#667085] hover:text-[#0F172A] font-semibold"
              )}
            >
              <Icon className="w-3.5 h-3.5 text-[#163A70]" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === "rbac" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {CIVORA_ROLES.map((r) => {
              const count = Object.values(rbacMatrix[r.id] || {}).filter(Boolean).length;
              return (
                <article key={r.id} className="shape-card bg-white border border-[#E2E8F0] p-4 space-y-2 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3FA] text-[#163A70] text-[11px] font-semibold">
                      {r.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-[6px] bg-[#EDF7F5] border border-[#B7E4DC] text-[#0F5C55] text-[11px] font-semibold tabular-nums">
                      {count} / {RBAC_CAPABILITIES.length} izin
                    </span>
                  </div>
                  <p className="text-xs text-[#475467] leading-relaxed">{r.summary}</p>
                </article>
              );
            })}
          </div>

          <div className="shape-card bg-white border border-[#E2E8F0] overflow-x-auto shadow-xs">
            <div className="px-5 py-4 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0F172A]">Matriks Kewenangan Peran (RBAC)</h2>
              <p className="text-xs text-[#667085] mt-0.5">
                Perubahan izin langsung memfilter navigasi sidebar, tombol aksi, serta perlindungan rute 403.
              </p>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475467]">
                <tr>
                  <th className="py-3 px-4 font-bold">Kewenangan &amp; Modul</th>
                  {CIVORA_ROLES.map((r) => (
                    <th key={r.id} className="py-3 px-4 font-bold text-center">
                      {r.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {RBAC_CAPABILITIES.map((cap) => (
                  <tr key={cap.key}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#0F172A]">{cap.label}</div>
                      <div className="text-[11px] text-[#667085]">{cap.scope}</div>
                    </td>
                    {CIVORA_ROLES.map((r) => {
                      const checked = Boolean(rbacMatrix[r.id]?.[cap.key]);
                      const locked = r.id === "admin" && cap.key === "manageRbac";
                      return (
                        <td key={r.id} className="py-3 px-4 text-center">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={locked}
                            onChange={(e) => handleToggleRbac(r.id, cap.key, e.target.checked)}
                            aria-label={`${cap.label} untuk ${r.title}`}
                            className="w-4 h-4 accent-[#163A70]"
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="shape-card bg-white border border-[#E2E8F0] overflow-x-auto shadow-xs">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0F172A]">Log Audit Akses &amp; Disposisi RBAC</h2>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475467]">
                <tr>
                  <th className="py-2.5 px-4 font-bold">Waktu</th>
                  <th className="py-2.5 px-4 font-bold">Aktor</th>
                  <th className="py-2.5 px-4 font-bold">Aktivitas</th>
                  <th className="py-2.5 px-4 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {rbacAudit.map((lg, i) => (
                  <tr key={`${lg.time}-${i}`}>
                    <td className="py-2.5 px-4 tabular-nums text-[#667085]">{lg.time}</td>
                    <td className="py-2.5 px-4 font-semibold text-[#0F172A]">{lg.actor}</td>
                    <td className="py-2.5 px-4 text-[#475467]">{lg.action}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full text-[11px] font-semibold",
                          lg.status.includes("403")
                            ? "bg-[#FEF3F2] text-[#B42318]"
                            : "bg-[#EDF7F5] text-[#0F6D5C]"
                        )}
                      >
                        {lg.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="shape-leaf bg-white border border-[#DCE4DB] overflow-x-auto civic-page-mount">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F3] border-b border-[#DCE4DB] text-xs font-bold text-[#55685E]">
              <tr>
                <th className="px-5 py-4">Pengguna</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4 tabular-nums">Laporan</th>
                <th className="px-5 py-4 tabular-nums">Relawan</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE4DB]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-[#1C2B24]">{u.full_name}</div>
                    <div className="text-xs text-[#55685E]">{u.email}</div>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-bold uppercase text-[#1F6F54]">
                    {u.system_role}
                  </td>
                  <td className="px-5 py-3.5 tabular-nums">{u.reports_count}</td>
                  <td className="px-5 py-3.5 tabular-nums">{u.volunteer_count}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                        u.is_active ? "bg-[#E9F5EE] text-[#1F6F54]" : "bg-[#FBECEC] text-[#A93232]"
                      }`}
                    >
                      {u.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {u.id !== user?.id && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleUserActive(u)}
                        className="rounded-full"
                      >
                        {u.is_active ? "Nonaktifkan" : "Aktifkan"}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "categories" && (
        <div className="space-y-5">
          <form onSubmit={handleCreateCategory} className="civic-cushion p-6 flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[200px] space-y-1.5">
              <label htmlFor="cat-new" className="text-xs font-bold text-[#1C2B24] block">
                Nama Kategori Baru
              </label>
              <input
                id="cat-new"
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Contoh: Sanitasi & Air Bersih"
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              />
            </div>
            <div className="w-48 space-y-1.5">
              <label htmlFor="cat-scope" className="text-xs font-bold text-[#1C2B24] block">
                Modul (Scope)
              </label>
              <select
                id="cat-scope"
                value={catScope}
                onChange={(e) => setCatScope(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              >
                <option value="report">Report</option>
                <option value="proposal">Voice (Proposal)</option>
                <option value="activity">Community Activity</option>
                <option value="service">Public Service</option>
              </select>
            </div>
            <Button type="submit" className="rounded-full">
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Tambah Kategori
            </Button>
          </form>

          <ul className="border-t border-[#DCE4DB] divide-y divide-[#DCE4DB]">
            {categories.map((c) => (
              <li key={c.id} className="civic-ruled-row py-4 px-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase text-[#1F6F54]">{c.scope}</div>
                  <div className="text-sm font-extrabold text-[#1C2B24]">{c.name}</div>
                </div>
                <Button size="sm" variant="outline" onClick={() => toggleCategory(c)} className="rounded-full">
                  {c.is_active ? "Aktif (Nonaktifkan)" : "Nonaktif (Aktifkan)"}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === "services" && (
        <form onSubmit={handleCreateService} className="shape-arch-soft bg-white border border-[#DCE4DB] p-7 sm:p-10 space-y-4 max-w-3xl civic-page-mount">
          <h2 className="text-lg font-bold text-[#1C2B24]">
            Tambah Entri Direktori Layanan Publik (CIVORA Service)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="svc-cat" className="text-xs font-bold text-[#1C2B24]">
                Kategori
              </label>
              <select
                id="svc-cat"
                value={svcCatId}
                onChange={(e) => setSvcCatId(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              >
                {categories
                  .filter((c) => c.scope === "service")
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="svc-reg" className="text-xs font-bold text-[#1C2B24]">
                Wilayah
              </label>
              <select
                id="svc-reg"
                value={svcRegId}
                onChange={(e) => setSvcRegId(e.target.value)}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="svc-name" className="text-xs font-bold text-[#1C2B24]">
                Nama Layanan
              </label>
              <input
                id="svc-name"
                type="text"
                required
                value={svcName}
                onChange={(e) => setSvcName(e.target.value)}
                placeholder="Contoh: Aktivasi Identitas Kependudukan Digital"
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="svc-agency" className="text-xs font-bold text-[#1C2B24]">
                Instansi Penyelenggara
              </label>
              <input
                id="svc-agency"
                type="text"
                required
                value={svcAgency}
                onChange={(e) => setSvcAgency(e.target.value)}
                placeholder="Contoh: Disdukcapil Kota Semarang"
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label htmlFor="svc-summary" className="text-xs font-bold text-[#1C2B24]">
              Ringkasan Layanan
            </label>
            <textarea
              id="svc-summary"
              required
              rows={2}
              value={svcSummary}
              onChange={(e) => setSvcSummary(e.target.value)}
              placeholder="Ringkasan tujuan layanan..."
              className="w-full p-3.5 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="svc-reqs" className="text-xs font-bold text-[#1C2B24]">
                Persyaratan (1 baris per poin)
              </label>
              <textarea
                id="svc-reqs"
                rows={3}
                value={svcReqs}
                onChange={(e) => setSvcReqs(e.target.value)}
                className="w-full p-3.5 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="svc-procs" className="text-xs font-bold text-[#1C2B24]">
                Prosedur (1 baris per langkah)
              </label>
              <textarea
                id="svc-procs"
                rows={3}
                value={svcProcs}
                onChange={(e) => setSvcProcs(e.target.value)}
                className="w-full p-3.5 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label htmlFor="svc-hours" className="text-xs font-bold text-[#1C2B24]">
                Jam Operasional
              </label>
              <input
                id="svc-hours"
                type="text"
                required
                value={svcHours}
                onChange={(e) => setSvcHours(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="svc-addr" className="text-xs font-bold text-[#1C2B24]">
                Alamat Lokasi
              </label>
              <input
                id="svc-addr"
                type="text"
                required
                value={svcAddress}
                onChange={(e) => setSvcAddress(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="svc-contact" className="text-xs font-bold text-[#1C2B24]">
                Kontak Resmi
              </label>
              <input
                id="svc-contact"
                type="text"
                value={svcContact}
                onChange={(e) => setSvcContact(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label htmlFor="svc-source" className="text-xs font-bold text-[#1C2B24]">
              Sumber Validasi Resmi (Wajib)
            </label>
            <input
              id="svc-source"
              type="text"
              required
              value={svcSource}
              onChange={(e) => setSvcSource(e.target.value)}
              placeholder="Contoh: Portal Resmi Pemkot Semarang"
              className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
            />
          </div>
          <Button type="submit" className="rounded-full">
            Simpan Layanan Publik
          </Button>
        </form>
      )}

      {tab === "audit" && (
        <ul className="border-t border-[#DCE4DB] divide-y divide-[#DCE4DB] civic-page-mount">
          {auditLogs.length === 0 ? (
            <li className="p-8 text-center text-sm text-[#55685E]">Belum ada catatan audit.</li>
          ) : (
            auditLogs.map((l) => (
              <li key={l.id} className="civic-ruled-row py-4 px-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-[#1C2B24]">{l.action}</span>{" "}
                  <span className="text-[#55685E]">
                    ({l.entity_type} · {l.entity_id.slice(0, 8)}...)
                  </span>
                  <div className="text-[#55685E] mt-0.5">
                    Oleh: {l.actor_name || l.actor_email || l.actor_user_id}
                  </div>
                </div>
                <span className="text-[#55685E] tabular-nums">{formatDateTime(l.created_at)}</span>
              </li>
            ))
          )}
        </ul>
      )}
    </DashboardShell>
  );
}
