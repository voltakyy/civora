"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Camera, CheckCircle2, HandHeart, PlusCircle, Users } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { CivicActivityCard } from "@/components/civora/CivicActivityCard";
import { CivicReportCard } from "@/components/civora/CivicReportCard";
import { Button } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { apiFetch, uploadImage } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { ActionNetworkItem, Activity, ActivityRegistration, Category } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";

export default function DashboardActionNetworkPage() {
  const { user, memberships, can } = useAuth();
  const [networkItems, setNetworkItems] = useState<ActionNetworkItem[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [actCategories, setActCategories] = useState<Category[]>([]);

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ActionNetworkItem | null>(null);
  const [orgId, setOrgId] = useState("");
  const [catId, setCatId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationName, setLocationName] = useState("");
  const [quota, setQuota] = useState(20);
  const [saving, setSaving] = useState(false);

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
  const canManage = can("manageCampaigns") || eligibleOrgs.length > 0;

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
      subtitle="Ubah laporan terverifikasi menjadi aksi kolaboratif komunitas, kelola relawan, dan publikasikan bukti dampak."
      actions={
        canManage && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => openCreateFromReport(null)}
            className="rounded-full"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            Buat Kegiatan Mandiri
          </Button>
        )
      }
    >
      {!canManage && (
        <div className="shape-badge-leaf border border-[#1D5B6B]/25 bg-[#EAF3F5] px-4 py-3 text-xs sm:text-sm text-[#1C2B24] flex flex-wrap items-center justify-between gap-3">
          <span>
            Butuh akun komunitas/kampus berstatus <strong>Terverifikasi</strong> untuk menginisiasi aksi.
          </span>
          <Link href="/dashboard/organizations">
            <Button size="sm" variant="secondary">
              Daftarkan Komunitas
            </Button>
          </Link>
        </div>
      )}

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
          <HandHeart className="w-5 h-5 text-[#163A70]" aria-hidden="true" />
          Isu Siap Ditindaklanjuti ({networkItems.length})
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {networkItems.map((item) => (
            <CivicReportCard
              key={item.report.id}
              report={item.report}
              showThumbnail={false}
              extraActions={
                canManage && item.linked_activities.length === 0 ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openCreateFromReport(item)}
                    className="rounded-full min-h-8 text-xs"
                  >
                    Inisiasi Aksi
                  </Button>
                ) : undefined
              }
            />
          ))}
        </div>
      </section>

      <section className="space-y-4 pt-3">
        <h2 className="text-lg font-bold text-[#0F172A]">Pas Kegiatan Komunitas</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {activities.map((act) => {
            const isMine = eligibleOrgs.some((o) => o.organization_id === act.organization_id);
            return (
              <CivicActivityCard
                key={act.id}
                activity={act}
                extraActions={
                  isMine || user?.system_role === "admin" ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openManageActivity(act.id)}
                        className="rounded-full min-h-8 text-xs"
                      >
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
                          className="rounded-full min-h-8 text-xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Tutup &amp; Dampak
                        </Button>
                      )}
                    </>
                  ) : undefined
                }
              />
            );
          })}
        </div>
      </section>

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
            <label htmlFor="act-org" className="text-xs font-bold text-[#1C2B24]">
              Organisasi Penyelenggara
            </label>
            <select
              id="act-org"
              value={orgId}
              onChange={(e) => setOrgId(e.target.value)}
              className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
            >
              {eligibleOrgs.map((m) => (
                <option key={m.organization_id} value={m.organization_id}>
                  {m.organization?.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="act-cat" className="text-xs font-bold text-[#1C2B24]">
              Kategori Kegiatan
            </label>
            <select
              id="act-cat"
              value={catId}
              onChange={(e) => setCatId(e.target.value)}
              className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
            >
              {actCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="act-title" className="text-xs font-bold text-[#1C2B24]">
              Judul Kegiatan
            </label>
            <input
              id="act-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="act-desc" className="text-xs font-bold text-[#1C2B24]">
              Deskripsi &amp; Kebutuhan
            </label>
            <textarea
              id="act-desc"
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3.5 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="act-loc" className="text-xs font-bold text-[#1C2B24]">
                Lokasi
              </label>
              <input
                id="act-loc"
                type="text"
                required
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="act-quota" className="text-xs font-bold text-[#1C2B24]">
                Kuota Relawan
              </label>
              <input
                id="act-quota"
                type="number"
                min={1}
                max={500}
                value={quota}
                onChange={(e) => setQuota(Number(e.target.value))}
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              />
            </div>
          </div>
          <Button type="submit" className="w-full rounded-full" disabled={saving}>
            {saving ? "Membuat Kegiatan..." : "Publikasikan Kegiatan"}
          </Button>
        </form>
      </Modal>

      <Modal
        open={Boolean(manageAct) && !impactOpen}
        onClose={() => setManageAct(null)}
        title={`Relawan: ${manageAct?.activity.title || ""}`}
        subtitle={`${manageAct?.registrations.length || 0} peserta terdaftar`}
      >
        {manageAct && (
          <div className="space-y-3">
            {manageAct.registrations.length === 0 ? (
              <p className="text-sm text-[#55685E]">Belum ada relawan yang mendaftar.</p>
            ) : (
              manageAct.registrations.map((reg) => (
                <div
                  key={reg.id}
                  className="rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] p-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold text-[#1C2B24]">
                      {reg.user?.full_name}
                    </div>
                    <div className="text-xs text-[#55685E]">
                      Status: <strong>{reg.status}</strong> {reg.note ? `· ${reg.note}` : ""}
                    </div>
                  </div>
                  {reg.status !== "attended" && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => markAttendance(manageAct.activity.id, reg.id, "attended")}
                      className="rounded-full"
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

      <Modal
        open={impactOpen && Boolean(manageAct)}
        onClose={() => setImpactOpen(false)}
        title="Publikasikan Laporan Dampak & Before/After"
        subtitle={manageAct?.activity.title}
      >
        <form onSubmit={handlePublishImpact} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="imp-summary" className="text-xs font-bold text-[#1C2B24]">
              Ringkasan Hasil Kegiatan
            </label>
            <textarea
              id="imp-summary"
              required
              minLength={10}
              rows={3}
              value={impactSummary}
              onChange={(e) => setImpactSummary(e.target.value)}
              placeholder="Contoh: Berhasil membersihkan 200 kg sampah dan membuka saluran air sepanjang 120 meter."
              className="w-full p-3.5 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="imp-att" className="text-xs font-bold text-[#1C2B24]">
                Relawan Hadir
              </label>
              <input
                id="imp-att"
                type="number"
                min={1}
                value={attendedCount}
                onChange={(e) => setAttendedCount(Number(e.target.value))}
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="imp-hours" className="text-xs font-bold text-[#1C2B24]">
                Total Jam Kontribusi
              </label>
              <input
                id="imp-hours"
                type="number"
                min={1}
                step="0.5"
                value={totalHours}
                onChange={(e) => setTotalHours(Number(e.target.value))}
                className="w-full h-11 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#1C2B24] block">Foto Sebelum</span>
              <img src={beforeUrl} alt="Before" className="w-full h-24 object-cover rounded-xl border border-[#DCE4DB]" />
              <label className="inline-flex items-center gap-1.5 text-xs text-[#1F6F54] font-bold cursor-pointer">
                <Camera className="w-3.5 h-3.5" aria-hidden="true" /> Ganti Foto
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadPhoto(e, setBeforeUrl)}
                />
              </label>
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#1C2B24] block">Foto Sesudah</span>
              <img src={afterUrl} alt="After" className="w-full h-24 object-cover rounded-xl border border-[#DCE4DB]" />
              <label className="inline-flex items-center gap-1.5 text-xs text-[#1F6F54] font-bold cursor-pointer">
                <Camera className="w-3.5 h-3.5" aria-hidden="true" /> Ganti Foto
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
            <label className="flex items-center gap-2 text-xs font-semibold text-[#1C2B24] cursor-pointer">
              <input
                type="checkbox"
                checked={resolveLinked}
                onChange={(e) => setResolveLinked(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              Otomatis tandai laporan tertaut sebagai Selesai (Resolved) di Transparansi Publik
            </label>
          )}

          <Button type="submit" className="w-full rounded-full" disabled={saving}>
            {saving ? "Mempublikasikan..." : "Publikasikan & Simpan Dampak"}
          </Button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
