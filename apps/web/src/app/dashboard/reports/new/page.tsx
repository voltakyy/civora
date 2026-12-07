"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Camera, Compass, MapPin, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { CivicMap } from "@/components/civora/CivicMap";
import { ActionabilityBadge, Button, KineticButton } from "@/components/ui/primitives";
import { RevealStage } from "@/components/ui/motion";
import { apiFetch, uploadImage } from "@/lib/api";
import { ACTIONABILITY_LABELS, URGENCY_LABELS } from "@/lib/format";
import { Actionability, Category, Region, Report } from "@/lib/types";

interface TriageSuggestion {
  category_id: string;
  category_slug: string;
  category_name: string;
  urgency: string;
  actionability: Actionability;
  priority_score: number;
  matched_signals: string[];
  disclaimer: string;
}

interface DuplicateMatch {
  id: string;
  tracking_code: string;
  title: string;
  status: string;
  address_text: string;
  distance_meters: number;
  support_count: number;
}

export default function NewReportPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);

  const [categoryId, setCategoryId] = useState("");
  const [regionId, setRegionId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [urgency, setUrgency] = useState("medium");
  const [addressText, setAddressText] = useState("");
  const [pos, setPos] = useState({ lat: -7.0555, lng: 110.4401 });
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [duplicates, setDuplicates] = useState<DuplicateMatch[]>([]);

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [triageLoading, setTriageLoading] = useState(false);
  const [triage, setTriage] = useState<TriageSuggestion | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Category[]>("/api/v1/categories?scope=report")
      .then((r) => {
        setCategories(r.data);
        if (r.data[0]) setCategoryId(r.data[0].id);
      })
      .catch(() => {});
    apiFetch<Region[]>("/api/v1/regions")
      .then((r) => {
        setRegions(r.data);
        const district = r.data.find((x) => x.level === "district") || r.data[0];
        if (district) {
          setRegionId(district.id);
          setPos({ lat: district.center_lat, lng: district.center_lng });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!categoryId) return;
    apiFetch<DuplicateMatch[]>(
      `/api/v1/reports/duplicates/check?lat=${pos.lat}&lng=${pos.lng}&category_id=${categoryId}`
    )
      .then((r) => setDuplicates(r.data))
      .catch(() => setDuplicates([]));
  }, [pos, categoryId]);

  const handleRegionChange = (rid: string) => {
    setRegionId(rid);
    const reg = regions.find((r) => r.id === rid);
    if (reg) {
      setPos({ lat: reg.center_lat, lng: reg.center_lng });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadImage(file);
      setMediaUrls((prev) => [...prev.slice(0, 3), url]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah foto");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<Report>("/api/v1/reports", {
        method: "POST",
        body: JSON.stringify({
          category_id: categoryId,
          region_id: regionId,
          title,
          description,
          urgency,
          latitude: pos.lat,
          longitude: pos.lng,
          address_text: addressText,
          is_anonymous: isAnonymous,
          media_urls: mediaUrls,
        }),
      });
      router.push(`/issues/${res.data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim laporan");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSuggestTriage = async () => {
    if (title.trim().length < 3 && description.trim().length < 3) {
      setError("Isi judul atau deskripsi singkat terlebih dahulu untuk klasifikasi otomatis.");
      return;
    }
    setError(null);
    setTriageLoading(true);
    try {
      const res = await apiFetch<TriageSuggestion>("/api/v1/reports/triage/suggest", {
        method: "POST",
        body: JSON.stringify({ title, description }),
      });
      setTriage(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memproses rekomendasi triage");
    } finally {
      setTriageLoading(false);
    }
  };

  const applyTriage = () => {
    if (!triage) return;
    if (triage.category_id) setCategoryId(triage.category_id);
    if (triage.urgency) setUrgency(triage.urgency);
  };

  const stepOneReady = title.trim().length >= 5 && description.trim().length >= 10;
  const stepTwoReady = addressText.trim().length > 2;
  const stepThreeReady = mediaUrls.length > 0;
  const completedSteps = (stepOneReady ? 1 : 0) + (stepTwoReady ? 1 : 0) + (stepThreeReady ? 1 : 0);

  return (
    <DashboardShell
      title="Buat Laporan Permasalahan Baru"
      subtitle="Masukkan informasi lapangan secara jelas dan tandai lokasi akurat agar cepat ditindaklanjuti."
    >
      {/* Live 3-Stage Form Readiness Stepper Ribbon */}
      <RevealStage variant="curtain">
        <div className="shape-chamfer bg-[#1C2B24] text-white px-5 sm:px-7 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            {[
              { code: "01", label: "Detail Masalah", ready: stepOneReady },
              { code: "02", label: "Titik & Patokan", ready: stepTwoReady },
              { code: "03", label: "Dokumentasi", ready: stepThreeReady },
            ].map((st) => (
              <span
                key={st.code}
                className={`inline-flex items-center gap-2 transition-opacity ${
                  st.ready ? "opacity-100 text-[#F28C38] font-bold" : "opacity-65 text-[#D8E6DD]"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[10px] font-extrabold inline-flex items-center justify-center ${
                    st.ready ? "bg-[#F28C38] text-[#1C2B24]" : "bg-white/15 text-white"
                  }`}
                >
                  {st.code}
                </span>
                {st.label}
              </span>
            ))}
          </div>
          <div className="sm:w-48 space-y-1">
            <div className="flex justify-between text-[11px] text-[#CDE7D8] tabular-nums">
              <span>Kelengkapan</span>
              <span className="font-bold text-[#F28C38]">{Math.round((completedSteps / 3) * 100)}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#F28C38] transition-all duration-500"
                style={{ width: `${Math.max(8, Math.round((completedSteps / 3) * 100))}%` }}
              />
            </div>
          </div>
        </div>
      </RevealStage>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* HOMELLO-inspired Spacious, Breathable Cozy Leaf Sheet */}
        <div className="lg:col-span-7 shape-leaf bg-white border border-[#DCE4DB] p-6 sm:p-9 space-y-6">
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-[#A93232]/35 bg-[#FBECEC] px-4 py-3 text-xs font-semibold text-[#A93232]"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="rep-category" className="text-xs font-bold text-[#1C2B24] block">
                Kategori Masalah
              </label>
              <select
                id="rep-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-12 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm text-[#1C2B24] focus:bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rep-urgency" className="text-xs font-bold text-[#1C2B24] block">
                Tingkat Urgensi
              </label>
              <select
                id="rep-urgency"
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
                className="w-full h-12 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm text-[#1C2B24] focus:bg-white"
              >
                <option value="low">Rendah</option>
                <option value="medium">Sedang</option>
                <option value="high">Tinggi</option>
                <option value="critical">Kritis (Membahayakan Keselamatan)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rep-title" className="text-xs font-bold text-[#1C2B24] block">
              Judul Laporan
            </label>
            <input
              id="rep-title"
              type="text"
              required
              minLength={5}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Saluran air RW 03 tersumbat sampah pasca hujan"
              className="w-full h-12 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm text-[#1C2B24] focus:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rep-desc" className="text-xs font-bold text-[#1C2B24] block">
              Ceritakan Kondisi Lapangan
            </label>
            <textarea
              id="rep-desc"
              required
              minLength={10}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan kondisi lapangan, sejak kapan terjadi, dan dampaknya terhadap warga sekitar..."
              className="w-full p-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm text-[#1C2B24] focus:bg-white leading-relaxed"
            />
          </div>

          {/* Triage Hint Card */}
          <div className="rounded-[24px] border border-[#1F6F54]/25 bg-[#E9F5EE] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#1C2B24] flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#1F6F54]" aria-hidden="true" />
                Asisten Triage Cerdas CIVORA
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleSuggestTriage}
                disabled={triageLoading}
                className="rounded-full"
              >
                {triageLoading ? "Menganalisis..." : "Bantu Klasifikasi Otomatis"}
              </Button>
            </div>
            {triage ? (
              <div className="space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white border border-[#DCE4DB] px-3 py-1 font-bold text-[#1C2B24]">
                    Kategori: {triage.category_name}
                  </span>
                  <span className="rounded-full bg-white border border-[#DCE4DB] px-3 py-1 font-bold text-[#1C2B24]">
                    Urgensi: {URGENCY_LABELS[triage.urgency] || triage.urgency}
                  </span>
                  <ActionabilityBadge actionability={triage.actionability} />
                  <span className="rounded-full bg-[#1C2B24] text-[#CDE7D8] px-3 py-1 font-bold tabular-nums">
                    Prioritas {triage.priority_score}/100
                  </span>
                </div>
                <div className="text-[#43544B]">
                  Sinyal kata kunci: {triage.matched_signals.join(", ")} ·{" "}
                  <em>{triage.disclaimer}</em>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button type="button" size="sm" variant="primary" onClick={applyTriage} className="rounded-full">
                    Terapkan Kategori &amp; Urgensi
                  </Button>
                  <span className="text-[11px] text-[#55685E]">
                    Jalur {ACTIONABILITY_LABELS[triage.actionability]} tetap ditinjau moderator.
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#43544B] leading-relaxed">
                Isi judul &amp; deskripsi lalu klik tombol di kanan untuk mendapatkan rekomendasi kategori,
                tingkat urgensi, dan estimasi kelayakan aksi komunitas.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="rep-region" className="text-xs font-bold text-[#1C2B24] block">
                Wilayah / Kecamatan
              </label>
              <select
                id="rep-region"
                value={regionId}
                onChange={(e) => handleRegionChange(e.target.value)}
                className="w-full h-12 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm text-[#1C2B24] focus:bg-white"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="rep-address" className="text-xs font-bold text-[#1C2B24] block">
                Patokan Alamat
              </label>
              <input
                id="rep-address"
                type="text"
                required
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                placeholder="Nama jalan, RT/RW, atau patokan terdekat"
                className="w-full h-12 px-4 rounded-2xl border border-[#DCE4DB] bg-[#FAF8F3] text-sm text-[#1C2B24] focus:bg-white"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <span className="text-xs font-bold text-[#1C2B24] block">
              Foto Dokumentasi (Maks. 4 file JPG/PNG/WEBP, 5MB)
            </span>
            <label className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#1F6F54] bg-[#E9F5EE]/70 px-5 min-h-11 text-xs font-bold text-[#1C2B24] cursor-pointer hover:bg-[#CDE7D8]/70 transition-colors">
              <Camera className="w-4 h-4 text-[#1F6F54]" aria-hidden="true" />
              <span>{uploading ? "Mengunggah..." : "Unggah Foto Kondisi"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileUpload}
                className="hidden"
                disabled={uploading || mediaUrls.length >= 4}
              />
            </label>
            {mediaUrls.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2">
                {mediaUrls.map((url, idx) => (
                  <div key={url} className="relative w-24 h-20 rounded-2xl overflow-hidden border border-[#DCE4DB]">
                    <img src={url} alt="Preview dokumentasi" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setMediaUrls((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#1C2B24]/80 text-white flex items-center justify-center"
                      aria-label="Hapus foto"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="flex items-center gap-2.5 text-xs sm:text-sm text-[#1C2B24] cursor-pointer">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="w-4 h-4 rounded border-[#DCE4DB]"
            />
            Sembunyikan nama saya di tampilan publik (Anonim)
          </label>

          <KineticButton
            type="submit"
            disabled={submitting}
            label={submitting ? "Mengirim Laporan..." : "Kirim Laporan ke CIVORA"}
            tone="primary"
            size="lg"
            className="w-full"
          />
        </div>

        {/* Dark Leaf-Flip Spatial Map Picker & 400m Duplicate Radar */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className="shape-leaf-flip bg-[#1C2B24] text-white p-5 sm:p-6 space-y-3.5 shadow-[0_24px_60px_-28px_rgba(28,43,36,0.42)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#F28C38]" aria-hidden="true" />
                Klik Peta untuk Menentukan Titik
              </h2>
              <span className="shape-diagonal-tab bg-[#F28C38] text-[#1C2B24] px-3 py-0.5 text-[11px] font-bold tabular-nums">
                {pos.lat.toFixed(4)}, {pos.lng.toFixed(4)}
              </span>
            </div>
            <div className="shape-chamfer overflow-hidden bg-white">
              <CivicMap
                pickerMode
                selectedPos={pos}
                center={[pos.lat, pos.lng]}
                zoom={14}
                heightClass="h-[320px]"
                onPickLocation={(lat, lng) => setPos({ lat, lng })}
              />
            </div>
          </div>

          {duplicates.length > 0 && (
            <div className="shape-chamfer border border-[#9A4F0C]/35 bg-[#FDF2E6] p-5 space-y-3 civic-page-mount">
              <div className="flex items-start gap-2.5 text-xs font-bold text-[#9A4F0C]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Terdeteksi {duplicates.length} laporan serupa dalam radius 400m. Anda dapat
                  mendukung laporan yang sudah ada agar prioritas meningkat:
                </span>
              </div>
              <div className="space-y-2">
                {duplicates.map((d) => (
                  <Link
                    key={d.id}
                    href={`/issues/${d.id}`}
                    className="block rounded-2xl bg-white border border-[#DCE4DB] p-3.5 hover:border-[#1F6F54] transition-colors"
                  >
                    <div className="flex justify-between text-[11px] font-bold text-[#1F6F54] tabular-nums">
                      <span>{d.tracking_code}</span>
                      <span>~{d.distance_meters}m · {d.support_count} dukungan</span>
                    </div>
                    <div className="text-xs font-bold text-[#1C2B24] mt-0.5">{d.title}</div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </form>
    </DashboardShell>
  );
}
