"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Camera, CheckCircle2, Compass, Image as ImageIcon, MapPin, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/civora/DashboardShell";
import { CivicMap } from "@/components/civora/CivicMap";
import { ActionabilityBadge, Button, cn } from "@/components/ui/primitives";
import { IS_STATIC_DEMO, apiFetch, uploadImage, withBasePath } from "@/lib/api";
import { ACTIONABILITY_LABELS, URGENCY_LABELS } from "@/lib/format";
import { Actionability, Category, Region, Report } from "@/lib/types";

const DEFAULT_DOC_BANNERS = [
  { url: "/images/impact-before.jpg", label: "Drainase / Taman" },
  { url: "/images/report-pju.jpg", label: "Lampu Jalan / PJU" },
  { url: "/images/prop-mobility.jpg", label: "Jalan & Pedestrian" },
  { url: "/images/prop-community.jpg", label: "Fasilitas Warga" },
];

function bannerForCategory(catId: string): string {
  if (catId === "c2") return "/images/report-pju.jpg";
  if (catId === "c3") return "/images/impact-before.jpg";
  if (catId === "c1") return "/images/prop-community.jpg";
  return "/images/impact-before.jpg";
}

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
  const [defaultBannerUrl, setDefaultBannerUrl] = useState("/images/impact-before.jpg");
  const [bannerManuallyPicked, setBannerManuallyPicked] = useState(false);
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
        if (r.data[0]) {
          setCategoryId(r.data[0].id);
          setDefaultBannerUrl(bannerForCategory(r.data[0].id));
        }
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

  const handleCategoryChange = (cid: string) => {
    setCategoryId(cid);
    if (!bannerManuallyPicked) {
      setDefaultBannerUrl(bannerForCategory(cid));
    }
  };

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
      if (IS_STATIC_DEMO) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = () => reject(new Error("Gagal membaca file gambar"));
          reader.readAsDataURL(file);
        });
        setMediaUrls((prev) => [...prev.slice(0, 3), dataUrl]);
      } else {
        const url = await uploadImage(file);
        setMediaUrls((prev) => [...prev.slice(0, 3), url]);
      }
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
      const effectiveMedia = mediaUrls.length > 0 ? mediaUrls : [defaultBannerUrl];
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
          media_urls: effectiveMedia,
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
    if (triage.category_id) {
      handleCategoryChange(triage.category_id);
    }
    if (triage.urgency) setUrgency(triage.urgency);
  };

  const activePreviewUrl = mediaUrls[0] || defaultBannerUrl;
  const stepOneReady = title.trim().length >= 5 && description.trim().length >= 10;
  const stepTwoReady = addressText.trim().length > 2;
  const stepThreeReady = Boolean(activePreviewUrl);
  const completedSteps = (stepOneReady ? 1 : 0) + (stepTwoReady ? 1 : 0) + (stepThreeReady ? 1 : 0);

  return (
    <DashboardShell
      title="Buat Laporan Permasalahan Baru"
      subtitle="Isi detail singkat, tandai titik peta Semarang, pilih atau unggah dokumentasi, lalu kirim."
    >
      {/* Clean Sovereign Navy Readiness Ribbon */}
      <div className="shape-card bg-[#0F2442] text-white px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          {[
            { code: "01", label: "Detail Masalah", ready: stepOneReady },
            { code: "02", label: "Titik & Patokan", ready: stepTwoReady },
            { code: "03", label: "Dokumentasi", ready: stepThreeReady },
          ].map((st) => (
            <span
              key={st.code}
              className={cn(
                "inline-flex items-center gap-2 transition-opacity",
                st.ready ? "opacity-100 text-[#5EEAD4] font-semibold" : "opacity-70 text-[#CBD5E1]"
              )}
            >
              <span
                className={cn(
                  "w-5 h-5 rounded-full text-[10px] font-bold inline-flex items-center justify-center tabular-nums",
                  st.ready ? "bg-[#5EEAD4] text-[#0F2442]" : "bg-white/15 text-white"
                )}
              >
                {st.code}
              </span>
              {st.label}
            </span>
          ))}
        </div>
        <div className="sm:w-48 space-y-1">
          <div className="flex justify-between text-[11px] text-[#CBD5E1] tabular-nums">
            <span>Kelengkapan</span>
            <span className="font-bold text-[#5EEAD4]">{Math.round((completedSteps / 3) * 100)}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#5EEAD4] transition-all duration-300"
              style={{ width: `${Math.round((completedSteps / 3) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 shape-card bg-white border border-[#E2E8F0] p-5 sm:p-7 space-y-5 shadow-xs">
          {error && (
            <div
              role="alert"
              className="rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#B42318]"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="rep-category" className="text-xs font-bold text-[#0F172A] block">
                Kategori Masalah
              </label>
              <select
                id="rep-category"
                value={categoryId}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="shape-input-studio w-full h-11 px-3.5 border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rep-urgency" className="text-xs font-bold text-[#0F172A] block">
                Tingkat Urgensi
              </label>
              <select
                id="rep-urgency"
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
                className="shape-input-studio w-full h-11 px-3.5 border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
              >
                <option value="low">Rendah</option>
                <option value="medium">Sedang</option>
                <option value="high">Tinggi</option>
                <option value="critical">Kritis (Membahayakan Keselamatan)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rep-title" className="text-xs font-bold text-[#0F172A] block">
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
              className="shape-input-studio w-full h-11 px-3.5 border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rep-desc" className="text-xs font-bold text-[#0F172A] block">
              Kondisi Lapangan
            </label>
            <textarea
              id="rep-desc"
              required
              minLength={10}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Kondisi singkat dan dampaknya bagi warga sekitar..."
              className="shape-input-studio w-full p-3.5 border border-[#CBD5E1] bg-white text-sm text-[#0F172A] leading-relaxed"
            />
          </div>

          {/* Triage Assist */}
          <div className="rounded-[12px] border border-[#BFDBFE] bg-[#EEF3FA] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#0F172A] flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
                Asisten Triage Otomatis
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleSuggestTriage}
                disabled={triageLoading}
              >
                {triageLoading ? "Menganalisis..." : "Deteksi Kategori & Urgensi"}
              </Button>
            </div>
            {triage ? (
              <div className="space-y-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#CBD5E1] font-semibold text-[#0F172A]">
                    {triage.category_name}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#CBD5E1] font-semibold text-[#0F172A]">
                    Prioritas: {URGENCY_LABELS[triage.urgency] || triage.urgency}
                  </span>
                  <ActionabilityBadge actionability={triage.actionability} />
                  <span className="px-2.5 py-0.5 rounded-[6px] bg-[#0F2442] text-white font-bold tabular-nums">
                    Skor {triage.priority_score}/100
                  </span>
                </div>
                <div className="text-[11px] text-[#475467]">
                  {triage.matched_signals.join(", ")} &middot; <em>{triage.disclaimer}</em>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button type="button" size="sm" variant="primary" onClick={applyTriage}>
                    Terapkan Saran
                  </Button>
                  <span className="text-[11px] text-[#475467]">
                    Jalur {ACTIONABILITY_LABELS[triage.actionability]} tetap ditinjau moderator.
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#475467]">
                Isi judul &amp; kondisi lalu klik tombol kanan untuk saran kategori cepat.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="rep-region" className="text-xs font-bold text-[#0F172A] block">
                Wilayah / Kecamatan
              </label>
              <select
                id="rep-region"
                value={regionId}
                onChange={(e) => handleRegionChange(e.target.value)}
                className="shape-input-studio w-full h-11 px-3.5 border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="rep-address" className="text-xs font-bold text-[#0F172A] block">
                Patokan Alamat
              </label>
              <input
                id="rep-address"
                type="text"
                required
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                placeholder="Nama jalan, RT/RW, atau patokan"
                className="shape-input-studio w-full h-11 px-3.5 border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
              />
            </div>
          </div>

          {/* Sesi Dokumentasi & Banner Default Terpasang Otomatis */}
          <div className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
                Sesi Dokumentasi &amp; Banner Laporan
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EDF7F5] border border-[#B7E4DC] text-[#0F6D5C] text-[11px] font-semibold">
                <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                {mediaUrls.length > 0 ? `${mediaUrls.length} Foto Unggahan Aktif` : "Banner Default Aktif"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-5 h-32 rounded-[10px] overflow-hidden border border-[#CBD5E1] bg-white">
                <img
                  src={withBasePath(activePreviewUrl)}
                  alt="Preview banner dokumentasi laporan"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 space-y-2.5">
                <p className="text-xs text-[#475467] leading-relaxed">
                  Setiap laporan otomatis disertai banner dokumentasi agar tampil jelas di halaman Laporan. Anda dapat mengganti template banner atau mengunggah foto lapangan sendiri.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {DEFAULT_DOC_BANNERS.map((b) => {
                    const active = mediaUrls.length === 0 && defaultBannerUrl === b.url;
                    return (
                      <button
                        key={b.url}
                        type="button"
                        onClick={() => {
                          setDefaultBannerUrl(b.url);
                          setBannerManuallyPicked(true);
                        }}
                        className={cn(
                          "px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors",
                          active
                            ? "bg-[#163A70] text-white border-[#163A70]"
                            : "bg-white text-[#475467] border-[#CBD5E1] hover:border-[#163A70]"
                        )}
                      >
                        {b.label}
                      </button>
                    );
                  })}
                </div>
                <label className="inline-flex items-center gap-2 rounded-full border border-[#CBD5E1] bg-white px-4 h-9 text-xs font-semibold text-[#0F172A] cursor-pointer hover:border-[#163A70]">
                  <Camera className="w-3.5 h-3.5 text-[#163A70]" aria-hidden="true" />
                  <span>{uploading ? "Memproses..." : "Unggah Foto Sendiri"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={uploading || mediaUrls.length >= 4}
                  />
                </label>
              </div>
            </div>

            {mediaUrls.length > 0 && (
              <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[#E2E8F0]">
                {mediaUrls.map((url, idx) => (
                  <div key={idx} className="relative w-20 h-16 rounded-[10px] overflow-hidden border border-[#CBD5E1]">
                    <img src={withBasePath(url)} alt="Preview unggahan" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setMediaUrls((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#0F2442]/85 text-white flex items-center justify-center"
                      aria-label="Hapus foto"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="flex items-center gap-2.5 text-xs sm:text-sm text-[#0F172A] cursor-pointer">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="w-4 h-4 rounded border-[#CBD5E1]"
            />
            Sembunyikan nama saya di tampilan publik (Anonim)
          </label>

          <Button type="submit" disabled={submitting} variant="primary" size="lg" className="w-full">
            {submitting ? "Mengirim Laporan..." : "Kirim Laporan ke CIVORA"}
          </Button>
        </div>

        {/* Spatial Map Picker & 400m Duplicate Radar */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className="shape-card bg-white border border-[#E2E8F0] p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#163A70]" aria-hidden="true" />
                Klik Peta untuk Menentukan Titik
              </h2>
              <span className="px-2.5 py-0.5 rounded-[6px] bg-[#EEF3FA] border border-[#BFDBFE] text-[#163A70] text-[11px] font-bold tabular-nums">
                {pos.lat.toFixed(4)}, {pos.lng.toFixed(4)}
              </span>
            </div>
            <div className="rounded-[12px] overflow-hidden border border-[#E2E8F0] bg-white">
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
            <div className="shape-card border border-[#FED7AA] bg-[#FFF7ED] p-5 space-y-3">
              <div className="flex items-start gap-2.5 text-xs font-bold text-[#C2410C]">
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
                    className="block rounded-[10px] bg-white border border-[#E2E8F0] p-3 hover:border-[#163A70] transition-colors"
                  >
                    <div className="flex justify-between text-[11px] font-bold text-[#163A70] tabular-nums">
                      <span>{d.tracking_code}</span>
                      <span>~{d.distance_meters}m &middot; {d.support_count} dukungan</span>
                    </div>
                    <div className="text-xs font-bold text-[#0F172A] mt-0.5">{d.title}</div>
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
