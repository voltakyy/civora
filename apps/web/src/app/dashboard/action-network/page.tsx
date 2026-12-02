"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Camera, CheckCircle2, HandHeart, PlusCircle, Users } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { ActionabilityBadge, Button, StatusBadge } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { apiFetch, uploadImage } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { ActionNetworkItem, Activity, ActivityRegistration, Category } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

export default function DashboardActionNetworkPage() {
  const { user, memberships } = useAuth();
  const [networkItems, setNetworkItems] = useState<ActionNetworkItem[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [actCategories, setActCategories] = useState<Category[]>([]);

  // Create Activity Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ActionNetworkItem | null>(null);
  const [orgId, setOrgId] = useState("");
  const [catId, setCatId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationName, setLocationName] = useState("");
  const [quota, setQuota] = useState(20);
  const [saving, setSaving] = useState(false);

  // Manage Volunteers & Publish Impact Modal
  const [manageAct, setManageAct] = useState<{
    activity: Activity;
    registrations: ActivityRegistration[];
  } | null>(null);
  const [impactOpen, setImpactOpen] = useState(false);
  const [impactSummary, setImpactSummary] = useState("");
  const [attendedCount, setAttendedCount] = useState(0);
  const [totalHours, setTotalHours] = useState(0);
  const [beforeUrl, setBeforeUrl] = useState("/uploads/demo-park-before.svg");
  const [afterUrl, setAfterUrl] = useState("/uploads/demo-park-after.svg");
  const [resolveLinked, setResolveLinked] = useState(true);

  const eligibleOrgs = memberships.filter(
    (m) =>
      m.organization?.verification_status === "verified" &&
      (m.organization.type === "community" || m.organization.type === "educational")
  );
  const canManage = user?.system_role === "admin" || eligibleOrgs.length > 0;

  const loadAll = useCallback(async () => {
    apiFetch<ActionNetworkItem[]>("/api/v1/action-network")
      .then((r) => setNetworkItems(r.data))
      .catch(() => {});
    apiFetch<Activity[]>("/api/v1/activities")
      .then((r) => setActivities(r.data))
      .catch(() => {});
    apiFetch<Category[]>("/api/v1/categories?scope=activity")
      .then((r) => {
        setActCategories(r.data);
        if (r.data[0]) setCatId(r.data[0].id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (eligibleOrgs[0] && !orgId) {
      setOrgId(eligibleOrgs[0].organization_id);
    }
  }, [eligibleOrgs, orgId]);

  const openCreateFromReport = (item: ActionNetworkItem | null) => {
    setSelectedReport(item);
    if (item) {
      setTitle(`Aksi Kolaboratif: ${item.report.title}`);
      setDescription(
        `Menindaklanjuti laporan ${item.report.tracking_code} di ${item.report.address_text} bersama warga dan relawan.`
      );
      setLocationName(item.report.address_text);
    } else {
      setTitle("");
      setDescription("");
      setLocationName("");
    }
    setCreateOpen(true);
  };

  const handleCreateActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgId) return;
    setSaving(true);
    try {
      const rep = selectedReport?.report;
      const start = new Date(Date.now() + 72 * 3600 * 1000).toISOString();
      const end = new Date(Date.now() + 75 * 3600 * 1000).toISOString();
      await apiFetch("/api/v1/activities", {
        method: "POST",
        body: JSON.stringify({
          organization_id: orgId,
          linked_report_id: rep?.id || null,
          category_id: catId,
          region_id: rep?.region_id || eligibleOrgs[0]?.organization?.region_id || "",
          title,
          description,
          start_at: start,
          end_at: end,
          latitude: rep?.latitude ?? -7.0555,
          longitude: rep?.longitude ?? 110.4401,
          location_name: locationName,
          volunteer_quota: Number(quota),
        }),
      });
      setCreateOpen(false);
      await loadAll();
    } finally {
      setSaving(false);
    }
  };

  const openManageActivity = async (actId: string) => {
    const res = await apiFetch<{
      activity: Activity;
      registrations: ActivityRegistration[];
    }>(`/api/v1/activities/${actId}`);
    setManageAct(res.data);
  };

  const markAttendance = async (actId: string, regId: string, status: string) => {
    await apiFetch(`/api/v1/activities/${actId}/registrations/${regId}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await openManageActivity(actId);
  };

  const handlePublishImpact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manageAct) return;
    setSaving(true);
    try {
      await apiFetch(`/api/v1/activities/${manageAct.activity.id}/impact`, {
        method: "POST",
        body: JSON.stringify({
          summary: impactSummary,
          attended_count: Number(attendedCount),
          total_volunteer_hours: Number(totalHours),
          before_photo_url: beforeUrl,
          after_photo_url: afterUrl,
          resolve_linked_report: resolveLinked,
        }),
      });
      setImpactOpen(false);
      setManageAct(null);
      await loadAll();
    } finally {
      setSaving(false);
    }
  };

  const handleUploadPhoto = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (url: string) => void
  ) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = await uploadImage(f);
    setter(url);
  };

  return (
    <DashboardShell
      title="CIVORA Action Network & Kegiatan"
      subtitle="Ubah laporan terverifikasi menjadi kegiatan komunitas, kelola relawan, dan publikasikan bukti dampak."
      actions={
        canManage && (
          <Button variant="primary" size="sm" onClick={() => openCreateFromReport(null)}>
            <PlusCircle className="w-4 h-4" />
            Buat Kegiatan Mandiri
          </Button>
        )
      }
    >
      {!canManage && (
        <div className="rounded-xl border border-[#247BA0]/30 bg-[#EBF4F8] p-4 text-sm text-[#172D38] flex flex-wrap items-center justify-between gap-3">
          <span>
            Untuk membuat kegiatan atas nama komunitas/kampus, organisasi Anda harus terdaftar dan
            berstatus <strong>Terverifikasi</strong>.
          </span>
          <Link href="/dashboard/organizations">
            <Button size="sm" variant="secondary">
              Daftarkan Komunitas
            </Button>
          </Link>
        </div>
      )}

      {/* Section 1: Verified Reports ready for Community Action */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#153B50] flex items-center gap-2">
          <HandHeart className="w-5 h-5 text-[#167D83]" />
          Isu Terverifikasi Siap Ditindaklanjuti ({networkItems.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {networkItems.map((item) => (
            <div key={item.report.id} className="civic-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#167D83] tabular-nums">
                  {item.report.tracking_code}
                </span>
                <div className="flex items-center gap-1.5">
                  <StatusBadge status={item.report.status} />
                  <ActionabilityBadge actionability={item.report.actionability} />
                </div>
              </div>
              <h3 className="text-base font-bold text-[#172D38]">{item.report.title}</h3>
              <p className="text-xs text-[#586970]">{item.report.address_text}</p>
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E9E6]">
                <span className="text-xs text-[#586970]">
                  {item.linked_activities.length > 0
                    ? `${item.linked_activities.length} kegiatan tertaut`
                    : "Belum ada kegiatan"}
                </span>
                {canManage && item.linked_activities.length === 0 && (
                  <Button size="sm" onClick={() => openCreateFromReport(item)}>
                    Inisiasi Aksi Komunitas
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Activities Management */}
      <section className="space-y-3 pt-4">
        <h2 className="text-lg font-bold text-[#153B50]">Daftar Kegiatan Komunitas</h2>
        <div className="space-y-3">
          {activities.map((act) => {
            const isMine = eligibleOrgs.some((o) => o.organization_id === act.organization_id);
            return (
              <div
                key={act.id}
                className="civic-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-[#167D83]">{act.organization?.name}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-semibold ${
                        act.status === "completed"
                          ? "bg-[#EAF6F0] text-[#27845B]"
                          : "bg-[#E8F4F1] text-[#153B50]"
                      }`}
                    >
                      {act.status === "completed" ? "Selesai & Terdokumentasi" : "Terbuka"}
                    </span>
                    {act.linked_report && (
                      <span className="rounded-md bg-[#153B50] text-white px-2 py-0.5 text-[10px] font-bold">
                        Terkait {act.linked_report.tracking_code}
                      </span>
                    )}
                  </div>
                  <div className="text-base font-bold text-[#172D38]">{act.title}</div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#586970]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDateTime(act.start_at)}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Users className="w-3.5 h-3.5" />
                      {act.registered_count}/{act.volunteer_quota} relawan
                    </span>
                  </div>
                </div>

                {(isMine || user?.system_role === "admin") && (
                  <div className="flex items-center gap-2 shrink-0">
                    <Button size="sm" variant="outline" onClick={() => openManageActivity(act.id)}>
                      Kelola Relawan
                    </Button>
                    {act.status !== "completed" && (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={async () => {
                          await openManageActivity(act.id);
                          setAttendedCount(act.registered_count || 1);
                          setTotalHours((act.registered_count || 1) * 3);
                          setImpactSummary("");
                          setImpactOpen(true);
                        }}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Selesaikan &amp; Lapor Dampak
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Create Activity Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={
          selectedReport
            ? `Inisiasi Aksi untuk ${selectedReport.report.tracking_code}`
            : "Buat Kegiatan Komunitas Baru"
        }
      >
        <form onSubmit={handleCreateActivity} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#172D38]">Organisasi Penyelenggara</label>
            <select
              value={orgId}
              onChange={(e) => setOrgId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
            >
              {eligibleOrgs.map((m) => (
                <option key={m.organization_id} value={m.organization_id}>
                  {m.organization?.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#172D38]">Kategori Kegiatan</label>
            <select
              value={catId}
              onChange={(e) => setCatId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
            >
              {actCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#172D38]">Judul Kegiatan</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#172D38]">Deskripsi &amp; Kebutuhan</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Lokasi</label>
              <input
                type="text"
                required
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Kuota Relawan</label>
              <input
                type="number"
                min={1}
                max={500}
                value={quota}
                onChange={(e) => setQuota(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
              />
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? "Membuat Kegiatan..." : "Publikasikan Kegiatan"}
          </Button>
        </form>
      </Modal>

      {/* Manage Volunteers Modal */}
      <Modal
        open={Boolean(manageAct) && !impactOpen}
        onClose={() => setManageAct(null)}
        title={`Relawan: ${manageAct?.activity.title || ""}`}
        subtitle={`${manageAct?.registrations.length || 0} peserta terdaftar`}
      >
        {manageAct && (
          <div className="space-y-3">
            {manageAct.registrations.length === 0 ? (
              <p className="text-sm text-[#586970]">Belum ada relawan yang mendaftar.</p>
            ) : (
              manageAct.registrations.map((reg) => (
                <div
                  key={reg.id}
                  className="rounded-xl border border-[#E2E9E6] p-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-[#172D38]">
                      {reg.user?.full_name}
                    </div>
                    <div className="text-xs text-[#586970]">
                      Status: <strong>{reg.status}</strong> {reg.note ? `· ${reg.note}` : ""}
                    </div>
                  </div>
                  {reg.status !== "attended" && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => markAttendance(manageAct.activity.id, reg.id, "attended")}
                    >
                      Tandai Hadir
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </Modal>

      {/* Publish Impact Modal */}
      <Modal
        open={impactOpen && Boolean(manageAct)}
        onClose={() => setImpactOpen(false)}
        title="Publikasikan Laporan Dampak & Before/After"
        subtitle={manageAct?.activity.title}
      >
        <form onSubmit={handlePublishImpact} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#172D38]">
              Ringkasan Hasil Kegiatan
            </label>
            <textarea
              required
              minLength={10}
              rows={3}
              value={impactSummary}
              onChange={(e) => setImpactSummary(e.target.value)}
              placeholder="Contoh: Berhasil membersihkan 200 kg sampah dan membuka saluran air sepanjang 120 meter."
              className="w-full p-3 rounded-xl border border-[#E2E9E6] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Relawan Hadir</label>
              <input
                type="number"
                min={1}
                value={attendedCount}
                onChange={(e) => setAttendedCount(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#172D38]">Total Jam Kontribusi</label>
              <input
                type="number"
                min={1}
                step="0.5"
                value={totalHours}
                onChange={(e) => setTotalHours(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#172D38] block">Foto Sebelum</label>
              <img src={beforeUrl} alt="Before" className="w-full h-24 object-cover rounded-lg border" />
              <label className="inline-flex items-center gap-1.5 text-xs text-[#167D83] font-semibold cursor-pointer">
                <Camera className="w-3.5 h-3.5" /> Ganti Foto
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadPhoto(e, setBeforeUrl)}
                />
              </label>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#172D38] block">Foto Sesudah</label>
              <img src={afterUrl} alt="After" className="w-full h-24 object-cover rounded-lg border" />
              <label className="inline-flex items-center gap-1.5 text-xs text-[#167D83] font-semibold cursor-pointer">
                <Camera className="w-3.5 h-3.5" /> Ganti Foto
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadPhoto(e, setAfterUrl)}
                />
              </label>
            </div>
          </div>

          {manageAct?.activity.linked_report_id && (
            <label className="flex items-center gap-2 text-xs font-medium text-[#172D38]">
              <input
                type="checkbox"
                checked={resolveLinked}
                onChange={(e) => setResolveLinked(e.target.checked)}
                className="accent-[#27845B]"
              />
              Otomatis tandai laporan tertaut sebagai Selesai (Resolved) di Transparansi Publik
            </label>
          )}

          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? "Mempublikasikan..." : "Publikasikan & Simpan Dampak"}
          </Button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
