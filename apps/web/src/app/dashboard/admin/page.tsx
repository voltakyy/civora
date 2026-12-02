"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BookOpen, History, PlusCircle, ShieldAlert, Tags, Users } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { Button } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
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
  const { user } = useAuth();
  const [tab, setTab] = useState<"users" | "categories" | "services" | "audit">("users");

  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [categories, setCategories] = useState<AdminCategoryRow[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  // Create category form
  const [catName, setCatName] = useState("");
  const [catScope, setCatScope] = useState("report");

  // Create service form
  const [svcCatId, setSvcCatId] = useState("");
  const [svcRegId, setSvcRegId] = useState("");
  const [svcName, setSvcName] = useState("");
  const [svcAgency, setSvcAgency] = useState("");
  const [svcSummary, setSvcSummary] = useState("");
  const [svcReqs, setSvcReqs] = useState("");
  const [svcProcs, setSvcProcs] = useState("");
  const [svcHours, setSvcHours] = useState("Senin–Jumat 08.00–15.00 WIB");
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
        <div className="civic-card p-8 text-center space-y-2">
          <ShieldAlert className="w-8 h-8 text-[#D85C5C] mx-auto" />
          <div className="text-base font-bold text-[#172D38]">Akses Ditolak</div>
          <p className="text-sm text-[#586970]">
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
        <div className="rounded-xl border border-[#27845B]/40 bg-[#EAF6F0] px-4 py-3 text-xs font-medium text-[#172D38] flex items-center justify-between">
          <span>{notice}</span>
          <button onClick={() => setNotice(null)} className="underline font-semibold cursor-pointer">
            Tutup
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={tab === "users" ? "secondary" : "outline"} onClick={() => setTab("users")}>
          <Users className="w-4 h-4" />
          Pengguna ({users.length})
        </Button>
        <Button size="sm" variant={tab === "categories" ? "secondary" : "outline"} onClick={() => setTab("categories")}>
          <Tags className="w-4 h-4" />
          Kategori ({categories.length})
        </Button>
        <Button size="sm" variant={tab === "services" ? "secondary" : "outline"} onClick={() => setTab("services")}>
          <BookOpen className="w-4 h-4" />
          Tambah Layanan Publik
        </Button>
        <Button size="sm" variant={tab === "audit" ? "secondary" : "outline"} onClick={() => setTab("audit")}>
          <History className="w-4 h-4" />
          Log Audit ({auditLogs.length})
        </Button>
      </div>

      {tab === "users" && (
        <div className="civic-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F9FAF8] border-b border-[#E2E9E6] text-xs text-[#586970]">
              <tr>
                <th className="px-4 py-3">Pengguna</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3 tabular-nums">Laporan</th>
                <th className="px-4 py-3 tabular-nums">Relawan</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E9E6]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[#172D38]">{u.full_name}</div>
                    <div className="text-xs text-[#586970]">{u.email}</div>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold uppercase text-[#153B50]">
                    {u.system_role}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{u.reports_count}</td>
                  <td className="px-4 py-3 tabular-nums">{u.volunteer_count}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        u.is_active ? "bg-[#EAF6F0] text-[#27845B]" : "bg-[#FBECEC] text-[#B53D3D]"
                      }`}
                    >
                      {u.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.id !== user?.id && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleUserActive(u)}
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
        <div className="space-y-4">
          <form onSubmit={handleCreateCategory} className="civic-card p-5 flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[200px] space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Nama Kategori Baru</label>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Contoh: Sanitasi & Air Bersih"
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
              />
            </div>
            <div className="w-44 space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Modul (Scope)</label>
              <select
                value={catScope}
                onChange={(e) => setCatScope(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
              >
                <option value="report">Report</option>
                <option value="proposal">Voice (Proposal)</option>
                <option value="activity">Community Activity</option>
                <option value="service">Public Service</option>
              </select>
            </div>
            <Button type="submit">
              <PlusCircle className="w-4 h-4" />
              Tambah Kategori
            </Button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {categories.map((c) => (
              <div key={c.id} className="civic-card p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase text-[#167D83]">{c.scope}</div>
                  <div className="text-sm font-bold text-[#172D38]">{c.name}</div>
                </div>
                <Button size="sm" variant="outline" onClick={() => toggleCategory(c)}>
                  {c.is_active ? "Aktif (Nonaktifkan)" : "Nonaktif (Aktifkan)"}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "services" && (
        <form onSubmit={handleCreateService} className="civic-card p-6 space-y-4 max-w-3xl">
          <h2 className="text-base font-bold text-[#153B50]">
            Tambah Entri Direktori Layanan Publik (CIVORA Service)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Kategori</label>
              <select
                value={svcCatId}
                onChange={(e) => setSvcCatId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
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
              <label className="text-xs font-semibold text-[#172D38]">Wilayah</label>
              <select
                value={svcRegId}
                onChange={(e) => setSvcRegId(e.target.value)}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={svcName}
              onChange={(e) => setSvcName(e.target.value)}
              placeholder="Nama Layanan"
              className="h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
            <input
              type="text"
              required
              value={svcAgency}
              onChange={(e) => setSvcAgency(e.target.value)}
              placeholder="Instansi Penyelenggara"
              className="h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
          </div>
          <textarea
            required
            rows={2}
            value={svcSummary}
            onChange={(e) => setSvcSummary(e.target.value)}
            placeholder="Ringkasan layanan..."
            className="w-full p-3 rounded-xl border border-[#E2E9E6] text-sm"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <textarea
              rows={3}
              value={svcReqs}
              onChange={(e) => setSvcReqs(e.target.value)}
              placeholder="Persyaratan (1 baris per poin)"
              className="w-full p-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
            <textarea
              rows={3}
              value={svcProcs}
              onChange={(e) => setSvcProcs(e.target.value)}
              placeholder="Prosedur (1 baris per langkah)"
              className="w-full p-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={svcHours}
              onChange={(e) => setSvcHours(e.target.value)}
              placeholder="Jam Operasional"
              className="h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
            <input
              type="text"
              required
              value={svcAddress}
              onChange={(e) => setSvcAddress(e.target.value)}
              placeholder="Alamat Lokasi"
              className="h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
            <input
              type="text"
              value={svcContact}
              onChange={(e) => setSvcContact(e.target.value)}
              placeholder="Kontak Resmi"
              className="h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
          </div>
          <input
            type="text"
            required
            value={svcSource}
            onChange={(e) => setSvcSource(e.target.value)}
            placeholder="Sumber Validasi Resmi (Wajib)"
            className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
          />
          <Button type="submit">Simpan Layanan Publik</Button>
        </form>
      )}

      {tab === "audit" && (
        <div className="civic-card divide-y divide-[#E2E9E6]">
          {auditLogs.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#586970]">Belum ada catatan audit.</div>
          ) : (
            auditLogs.map((l) => (
              <div key={l.id} className="p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-[#153B50]">{l.action}</span>{" "}
                  <span className="text-[#586970]">
                    ({l.entity_type} · {l.entity_id.slice(0, 8)}…)
                  </span>
                  <div className="text-[#7B8B92] mt-0.5">
                    Oleh: {l.actor_name || l.actor_email || l.actor_user_id}
                  </div>
                </div>
                <span className="text-[#7B8B92] tabular-nums">{formatDateTime(l.created_at)}</span>
              </div>
            ))
          )}
        </div>
      )}
    </DashboardShell>
  );
}
