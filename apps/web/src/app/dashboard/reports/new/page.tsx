"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Camera, MapPin, Send, Sparkles, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { CivicMap } from "@/components/civora/CivicMap";
import { ActionabilityBadge, Button } from "@/components/ui/primitives";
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

  // Duplicate check whenever coordinates or category change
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

  return (
    <DashboardShell
      title="Buat Laporan Permasalahan Baru"
      subtitle="Sertakan lokasi peta yang akurat dan foto dokumentasi untuk mempercepat verifikasi."
    >
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 civic-card p-6 space-y-5">
          {error && (
            <div className="rounded-xl border border-[#D85C5C]/40 bg-[#FBECEC] px-4 py-3 text-xs font-medium text-[#B53D3D]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#172D38]">Kategori Masalah</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#172D38]">Tingkat Urgensi</label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
              >
                <option value="low">Rendah</option>
                <option value="medium">Sedang</option>
                <option value="high">Tinggi</option>
                <option value="critical">Kritis (Membahayakan Keselamatan)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#172D38]">Judul Laporan</label>
            <input
              type="text"
              required
              minLength={5}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Saluran air RW 03 tersumbat sampah pasca hujan"
              className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#172D38]">Deskripsi Lengkap</label>
            <textarea
              required
              minLength={10}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan kondisi lapangan, sejak kapan terjadi, dan dampaknya terhadap warga sekitar..."
              className="w-full p-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
            />
          </div>

          <div className="rounded-xl border border-[#70B7A5]/60 bg-[#E8F4F1]/65 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#153B50] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#167D83]" />
                Asisten Triage Cerdas CIVORA
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleSuggestTriage}
                disabled={triageLoading}
              >
                {triageLoading ? "Menganalisis..." : "Bantu Klasifikasi Otomatis"}
              </Button>
            </div>
            {triage ? (
              <div className="space-y-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white border border-[#E2E9E6] px-2.5 py-0.5 font-semibold text-[#153B50]">
                    Kategori: {triage.category_name}
                  </span>
                  <span className="rounded-full bg-white border border-[#E2E9E6] px-2.5 py-0.5 font-semibold text-[#172D38]">
                    Urgensi: {URGENCY_LABELS[triage.urgency] || triage.urgency}
                  </span>
                  <ActionabilityBadge actionability={triage.actionability} />
                  <span className="rounded-full bg-[#153B50] text-white px-2.5 py-0.5 font-bold tabular-nums">
                    Skor Prioritas {triage.priority_score}/100
                  </span>
                </div>
                <div className="text-[#586970]">
                  Sinyal kata kunci: {triage.matched_signals.join(", ")} ·{" "}
                  <em>{triage.disclaimer}</em>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <Button type="button" size="sm" variant="primary" onClick={applyTriage}>
                    Terapkan Kategori &amp; Urgensi
                  </Button>
                  <span className="text-[11px] text-[#586970]">
                    Jalur {ACTIONABILITY_LABELS[triage.actionability]} akan ditinjau moderator.
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#586970]">
                Isi judul &amp; deskripsi lalu klik tombol di kanan untuk mendapat saran kategori,
                urgensi, dan estimasi kelayakan aksi komunitas.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#172D38]">Wilayah / Kecamatan</label>
              <select
                value={regionId}
                onChange={(e) => handleRegionChange(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#172D38]">Patokan Alamat</label>
              <input
                type="text"
                required
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                placeholder="Nama jalan, RT/RW, atau patokan terdekat"
                className="w-full h-10 px-3 rounded-xl border border-[#E2E9E6] bg-white text-sm"
              />
            </div>
          </div>

          {/* Photo Upload */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#172D38] block">
              Foto Dokumentasi (Maks. 4 file JPG/PNG/WEBP, 5MB)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#167D83] bg-[#E8F4F1]/50 px-4 py-2.5 text-xs font-semibold text-[#153B50] cursor-pointer hover:bg-[#E8F4F1]">
                <Camera className="w-4 h-4 text-[#167D83]" />
                {uploading ? "Mengunggah..." : "Unggah Foto"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading || mediaUrls.length >= 4}
                />
              </label>
            </div>
            {mediaUrls.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2">
                {mediaUrls.map((url, idx) => (
                  <div key={url} className="relative w-24 h-20 rounded-xl overflow-hidden border border-[#E2E9E6]">
                    <img src={url} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setMediaUrls((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-white cursor-pointer"
                      aria-label="Hapus foto"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="flex items-center gap-2.5 text-xs text-[#172D38] cursor-pointer">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="rounded border-[#E2E9E6] accent-[#167D83]"
            />
            Sembunyikan nama saya di tampilan publik (Anonim)
          </label>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            <Send className="w-4 h-4" />
            {submitting ? "Mengirim Laporan..." : "Kirim Laporan ke CIVORA"}
          </Button>
        </div>

        {/* Right Column: Interactive Map Picker + Duplicate Detector */}
        <div className="lg:col-span-5 space-y-4">
          <div className="civic-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#153B50] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#167D83]" />
                Klik Peta untuk Menentukan Titik
              </h3>
              <span className="text-[11px] text-[#586970] tabular-nums">
                {pos.lat.toFixed(4)}, {pos.lng.toFixed(4)}
              </span>
            </div>
            <CivicMap
              pickerMode
              selectedPos={pos}
              center={[pos.lat, pos.lng]}
              zoom={14}
              heightClass="h-[300px]"
              onPickLocation={(lat, lng) => setPos({ lat, lng })}
            />
          </div>

          {duplicates.length > 0 && (
            <div className="rounded-2xl border border-[#E8A23A]/60 bg-[#FDF5E7] p-5 space-y-3">
              <div className="flex items-start gap-2 text-xs font-bold text-[#9A6212]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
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
                    className="block rounded-xl bg-white border border-[#E8A23A]/40 p-3 hover:border-[#167D83]"
                  >
                    <div className="flex justify-between text-[11px] font-bold text-[#167D83] tabular-nums">
                      <span>{d.tracking_code}</span>
                      <span>~{d.distance_meters}m · {d.support_count} dukungan</span>
                    </div>
                    <div className="text-xs font-semibold text-[#172D38] mt-0.5">{d.title}</div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </form>
    </DashboardShell>
  );
}
