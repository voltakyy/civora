"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Compass,
  FileWarning,
  HandHeart,
  MapPin,
  Megaphone,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { CivicMap, MapMarkerPoint } from "@/components/civora/CivicMap";
import { BeforeAfterCard } from "@/components/civora/BeforeAfterCard";
import {
  ActionabilityBadge,
  Button,
  EmptyState,
  KineticLink,
  StatusBadge,
  StudioSectionHead,
} from "@/components/ui/primitives";
import {
  CountUpValue,
  HorizontalScrollShowcase,
  MaskedHeadline,
  RevealStage,
  ScrollProgressRail,
} from "@/components/ui/motion";
import { apiFetch } from "@/lib/api";
import { STATUS_LABELS, formatDate } from "@/lib/format";
import {
  ActionNetworkItem,
  Activity,
  ActivityImpactReport,
  AnalyticsOverview,
  Report,
} from "@/lib/types";

interface TransparencyFeed {
  impact_showcase: {
    impact: ActivityImpactReport;
    activity: Activity;
    linked_report?: Report | null;
  }[];
}

interface EcosystemModule {
  id: string;
  code: string;
  name: string;
  title: string;
  href: string;
  ctaLabel: string;
  summary: string;
  highlights: string[];
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

const ECOSYSTEM_MODULES: EcosystemModule[] = [
  {
    id: "report",
    code: "M1",
    name: "CIVORA Report",
    title: "Pelaporan & Pelacakan Isu Publik",
    href: "/issues",
    ctaLabel: "Buka Peta & Laporan",
    summary:
      "Warga melaporkan masalah lingkungan beserta titik peta Leaflet, foto lapangan, dan deteksi potensi duplikat otomatis dalam radius 400 meter.",
    highlights: [
      "7 status ketat yang divalidasi state machine di backend",
      "Asisten Triage Cerdas dengan disclaimer peninjauan manusia",
      "Jejak audit permanen pada setiap pergantian status laporan",
    ],
    icon: FileWarning,
  },
  {
    id: "voice",
    code: "M2",
    name: "CIVORA Voice",
    title: "Aspirasi & Usulan Pembangunan",
    href: "/voice",
    ctaLabel: "Jelajahi Usulan Warga",
    summary:
      "Ruang usulan solusi pembangunan berbasis wilayah dengan dukungan 1-akun-1-suara, diskusi terbuka, dan tanggapan resmi instansi mitra.",
    highlights: [
      "Terstruktur: latar belakang, solusi yang diusulkan, dan dampak",
      "Penandaan jelas bahwa dukungan bersifat partisipatif, bukan keputusan anggaran otomatis",
      "Status pelacakan dari Terbuka hingga Diadopsi Program",
    ],
    icon: Megaphone,
  },
  {
    id: "service",
    code: "M3",
    name: "CIVORA Service",
    title: "Direktori Informasi Layanan Publik",
    href: "/services",
    ctaLabel: "Cari Layanan Publik",
    summary:
      "Pusat informasi syarat administrasi, prosedur langkah demi langkah, jam operasional, dan kontak resmi dengan catatan validasi sumber.",
    highlights: [
      "Metadata wajib berupa nama sumber dan tanggal verifikasi terakhir",
      "Pencarian cepat untuk layanan kependudukan, kesehatan, dan infrastruktur",
      "Status validasi terbuka agar informasi kedaluwarsa mudah ditinjau ulang",
    ],
    icon: BookOpen,
  },
  {
    id: "community",
    code: "M4",
    name: "CIVORA Action Network",
    title: "Mobilisasi Komunitas, Kampus & Relawan",
    href: "/community",
    ctaLabel: "Lihat Peluang Aksi",
    summary:
      "Menghubungkan laporan terverifikasi yang dapat ditangani komunitas atau secara hybrid langsung ke organisasi terverifikasi dan relawan.",
    highlights: [
      "Pencocokan komunitas & unit pengabdian kampus per wilayah",
      "Pendaftaran relawan dengan pantauan kuota dan catatan kehadiran",
      "Penutupan siklus laporan lewat unggahan dokumentasi dampak",
    ],
    icon: Users,
  },
  {
    id: "transparency",
    code: "M5",
    name: "CIVORA Transparency",
    title: "Timeline Akuntabilitas & Bukti Before/After",
    href: "/transparency",
    ctaLabel: "Periksa Timeline Publik",
    summary:
      "Membuka kronologi perubahan status setiap laporan secara publik lengkap dengan aktor penanggung jawab dan perbandingan visual hasil aksi.",
    highlights: [
      "Slider interaktif Sebelum dan Sesudah untuk verifikasi hasil lapangan",
      "Atribusi jelas antara admin, komunitas pelaksana, atau instansi mitra",
      "Audit trail kronologis yang dapat ditelusuri publik",
    ],
    icon: CheckCircle2,
  },
  {
    id: "insight",
    code: "M6",
    name: "CIVORA Insight",
    title: "Intelijen Data Kebutuhan Wilayah",
    href: "/transparency",
    ctaLabel: "Lihat Analitik & Unduh CSV",
    summary:
      "Menghitung metrik kinerja langsung dari database operasional untuk memetakan konsentrasi masalah, kecepatan penanganan, dan kontribusi relawan.",
    highlights: [
      "Definisi metrik terbuka: Verified Reports, Resolution Rate, Median Resolution Time",
      "Visualisasi distribusi kategori dan tren bulanan laporan",
      "Ekspor data mentah berformat CSV UTF-8 untuk kajian lanjutan",
    ],
    icon: BarChart3,
  },
];

const WORKFLOW_STAGES = [
  {
    step: "01",
    title: "Pin Lokasi & Cek Duplikat",
    desc: "Tandai peta, unggah foto, dan konsolidasikan aduan serupa dalam radius 400 meter.",
  },
  {
    step: "02",
    title: "Verifikasi & Pemilahan Jalur",
    desc: "Moderator memilah antara kewenangan instansi, aksi komunitas, atau kolaborasi hybrid.",
  },
  {
    step: "03",
    title: "Mobilisasi Action Network",
    desc: "Komunitas serta unit kampus membuka kegiatan relawan tertaut langsung ke laporan.",
  },
  {
    step: "04",
    title: "Foto Before/After & Audit",
    desc: "Laporan ditutup hanya ketika dampak lapangan terdokumentasi di timeline publik.",
  },
];

function ResolutionGauge({ percent }: { percent: number | null }) {
  const clamped = percent === null ? 0 : Math.max(0, Math.min(100, percent));
  const radius = 58;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center shrink-0">
      <svg
        viewBox="0 0 144 86"
        className="w-44 h-28 overflow-visible"
        role="img"
        aria-label={
          percent === null
            ? "Grafik tingkat penyelesaian laporan sedang dimuat"
            : `Tingkat penyelesaian laporan ${percent} persen`
        }
      >
        <path
          d="M 14 72 A 58 58 0 0 1 130 72"
          fill="none"
          stroke="rgba(205, 231, 216, 0.22)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 14 72 A 58 58 0 0 1 130 72"
          fill="none"
          stroke="#F28C38"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
        <text
          x="72"
          y="58"
          textAnchor="middle"
          className="fill-white font-extrabold text-[24px] tabular-nums"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          {percent === null ? "..." : `${percent}%`}
        </text>
        <text
          x="72"
          y="76"
          textAnchor="middle"
          className="fill-[#CDE7D8] text-[9px] font-semibold uppercase tracking-wider"
        >
          Resolution Rate
        </text>
      </svg>
    </div>
  );
}

export default function HomePage() {
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [actionItems, setActionItems] = useState<ActionNetworkItem[]>([]);
  const [recentReports, setRecentReports] = useState<Report[]>([]);
  const [showcases, setShowcases] = useState<TransparencyFeed["impact_showcase"]>([]);
  const [loading, setLoading] = useState(true);
  const [apiUnavailable, setApiUnavailable] = useState(false);

  const [heroLens, setHeroLens] = useState<"pulse" | "compare" | "map">("pulse");
  const [tickerPaused, setTickerPaused] = useState(false);
  const [activeShowcaseIdx, setActiveShowcaseIdx] = useState(0);
  const [activeModuleIdx, setActiveModuleIdx] = useState(0);
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  const loadHomeData = useCallback(async () => {
    setLoading(true);
    setApiUnavailable(false);
    try {
      const [anaRes, actRes, repRes, transRes] = await Promise.allSettled([
        apiFetch<AnalyticsOverview>("/api/v1/analytics/overview"),
        apiFetch<ActionNetworkItem[]>("/api/v1/action-network"),
        apiFetch<Report[]>("/api/v1/reports?limit=5"),
        apiFetch<TransparencyFeed>("/api/v1/transparency/feed"),
      ]);

      let anyOk = false;
      if (anaRes.status === "fulfilled") {
        setAnalytics(anaRes.value.data);
        anyOk = true;
      }
      if (actRes.status === "fulfilled") {
        setActionItems(actRes.value.data.slice(0, 4));
        anyOk = true;
      }
      if (repRes.status === "fulfilled") {
        setRecentReports(repRes.value.data.slice(0, 5));
        anyOk = true;
      }
      if (transRes.status === "fulfilled") {
        setShowcases(transRes.value.data.impact_showcase?.slice(0, 3) || []);
        anyOk = true;
      }
      if (!anyOk) {
        setApiUnavailable(true);
      }
    } catch {
      setApiUnavailable(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  const kpis = analytics?.kpis;
  const mapMarkers: MapMarkerPoint[] = (analytics?.map_points || []).map((m) => ({
    id: m.id,
    tracking_code: m.tracking_code,
    title: m.title,
    subtitle: `${m.category} · ${m.region}`,
    status: m.status,
    latitude: m.latitude,
    longitude: m.longitude,
    href: `/issues/${m.id}`,
  }));

  const currentShowcase = showcases[activeShowcaseIdx] || showcases[0] || null;
  const currentModule = ECOSYSTEM_MODULES[activeModuleIdx];
  const CurrentModuleIcon = currentModule.icon;

  const handleModuleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      setActiveModuleIdx((idx + 1) % ECOSYSTEM_MODULES.length);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveModuleIdx((idx - 1 + ECOSYSTEM_MODULES.length) % ECOSYSTEM_MODULES.length);
    }
  };

  const tickerEntries =
    recentReports.length > 0
      ? recentReports.map((r) => `${r.tracking_code} · ${r.title} (${STATUS_LABELS[r.status] || r.status})`)
      : ECOSYSTEM_MODULES.map((m) => `${m.code} · ${m.name}: ${m.title}`);

  const horizontalSlides = [
    /* Slide 1: Compact Arch-Framed Interactive Before/After Stage */
    <div
      key="slide-before-after"
      className="h-full lg:h-[clamp(305px,49vh,415px)] bg-white shape-arch-soft border border-[#DCE4DB] p-5 sm:p-6 flex flex-col justify-between gap-3 shadow-[0_24px_60px_-28px_rgba(28,43,36,0.16)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F5EE] px-3 py-0.5 text-xs font-bold text-[#1F6F54]">
            Slide 01 · Bukti Lapangan
          </span>
          <h3 className="text-base sm:text-lg font-extrabold text-[#1C2B24]">
            Perbandingan Interaktif Before / After
          </h3>
        </div>
        {showcases.length > 1 && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih dokumentasi Before/After">
            {showcases.map((item, idx) => (
              <button
                key={item.impact.id}
                type="button"
                onClick={() => setActiveShowcaseIdx(idx)}
                aria-pressed={idx === activeShowcaseIdx}
                className={`min-h-8 px-3 rounded-full text-xs font-semibold transition-colors ${
                  idx === activeShowcaseIdx
                    ? "bg-[#1C2B24] text-white"
                    : "bg-[#FAF8F3] border border-[#DCE4DB] text-[#43544B] hover:border-[#1F6F54]"
                }`}
              >
                Aksi #{idx + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="h-[220px] w-full rounded-2xl bg-[#E9F5EE]" />
      ) : currentShowcase ? (
        <BeforeAfterCard
          compact
          impact={currentShowcase.impact}
          activity={currentShowcase.activity}
          linkedReport={currentShowcase.linked_report}
        />
      ) : (
        <EmptyState
          icon={<CheckCircle2 className="w-5 h-5" aria-hidden="true" />}
          title="Menunggu dokumentasi Before/After"
          description="Dokumentasi tampil otomatis saat komunitas mempublikasikan laporan dampak."
        />
      )}
    </div>,

    /* Slide 2: Unboxed Editorial Action Network Ruled Queue */
    <div
      key="slide-action-queue"
      className="h-full lg:h-[clamp(305px,49vh,415px)] bg-[#E9F5EE] shape-leaf border border-[#1F6F54]/20 p-5 sm:p-6 flex flex-col justify-between gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#1F6F54]/20">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F6F54] px-3 py-0.5 text-xs font-bold text-white">
            Slide 02 · Action Network
          </span>
          <h3 className="text-base sm:text-lg font-extrabold text-[#1C2B24]">
            Isu Siap Digarap Komunitas &amp; Kampus
          </h3>
        </div>
        <Link href="/community" className="civic-studio-link text-xs font-bold text-[#1F6F54]">
          Antrean Penuh
        </Link>
      </div>

      {actionItems.length === 0 ? (
        <p className="text-sm text-[#43544B] py-4">
          {apiUnavailable
            ? "Menunggu sambungan API untuk memuat daftar isu terbuka."
            : "Seluruh isu Action Network telah ditindaklanjuti."}
        </p>
      ) : (
        <ul className="divide-y divide-[#1F6F54]/18 flex-1 overflow-y-auto no-scrollbar">
          {actionItems.slice(0, 3).map((item) => (
            <li key={item.report.id}>
              <Link
                href={`/issues/${item.report.id}`}
                className="civic-ruled-row group block py-2.5 px-3 transition-all"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1F6F54] tabular-nums">
                    {item.report.tracking_code}
                  </span>
                  <ActionabilityBadge actionability={item.report.actionability} />
                </div>
                <div className="mt-0.5 text-sm font-bold text-[#1C2B24] group-hover:text-[#1F6F54] transition-colors line-clamp-1">
                  {item.report.title}
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-[#43544B]">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#F28C38] shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.report.address_text}</span>
                  </span>
                  <span className="font-bold text-[#1C2B24] inline-flex items-center gap-1 shrink-0">
                    Detail
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-[#43544B]">
          Setiap laporan terverifikasi dapat diadopsi oleh komunitas terdaftar.
        </span>
        <KineticLink href="/community" label="Gabung Relawan" tone="primary" />
      </div>
    </div>,

    /* Slide 3: Chamfered Architectural Live Semarang Geospatial Map */
    <div
      key="slide-geospatial"
      className="h-full lg:h-[clamp(305px,49vh,415px)] bg-[#1C2B24] text-[#FAF8F3] shape-leaf-flip p-5 sm:p-6 flex flex-col justify-between gap-3 shadow-[0_28px_60px_-28px_rgba(28,43,36,0.48)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F28C38] px-3 py-0.5 text-xs font-bold text-[#1C2B24]">
            Slide 03 · Peta Wilayah Pilot
          </span>
          <h3 className="text-base sm:text-lg font-extrabold text-white">
            Sebaran Masalah Kota Semarang
          </h3>
        </div>
        <KineticLink href="/issues" label="Buka Peta Penuh" tone="accent" />
      </div>

      <div className="shape-chamfer overflow-hidden bg-white">
        <CivicMap markers={mapMarkers} heightClass="h-[225px] sm:h-[250px]" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#D8E6DD]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#175540]" aria-hidden="true" />
            Selesai
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F28C38]" aria-hidden="true" />
            Instansi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#CDE7D8]" aria-hidden="true" />
            Terverifikasi
          </span>
        </div>
        <span className="tabular-nums font-semibold text-[#CDE7D8]">
          {mapMarkers.length} titik koordinat aktif
        </span>
      </div>
    </div>,

    /* Slide 4: Open Unboxed Recent Chronology + Transparency Jump */
    <div
      key="slide-chronology"
      className="h-full lg:h-[clamp(305px,49vh,415px)] bg-[#FFFFFF] shape-leaf border border-[#DCE4DB] p-5 sm:p-6 flex flex-col justify-between gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#DCE4DB]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C2B24] px-3 py-0.5 text-xs font-bold text-[#F28C38]">
            Slide 04 · Audit Kronologis
          </span>
          <h3 className="text-base sm:text-lg font-extrabold text-[#1C2B24]">
            Aktivitas Laporan Warga Terbaru
          </h3>
        </div>
        <Link href="/issues" className="civic-studio-link text-xs font-bold text-[#1F6F54]">
          Semua Laporan
        </Link>
      </div>

      <ul className="divide-y divide-[#DCE4DB] flex-1 overflow-y-auto no-scrollbar">
        {recentReports.length === 0 ? (
          <li className="py-4 text-sm text-[#43544B]">
            Menunggu data laporan masuk dari server wilayah pilot.
          </li>
        ) : (
          recentReports.slice(0, 3).map((rep) => (
            <li key={rep.id}>
              <Link
                href={`/issues/${rep.id}`}
                className="civic-ruled-row group block py-2.5 px-3 transition-all"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-[#55685E] tabular-nums">
                    <span className="font-bold text-[#1F6F54]">{rep.tracking_code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{rep.region?.name || "Kota Semarang"}</span>
                  </div>
                  <StatusBadge status={rep.status} />
                </div>
                <div className="mt-0.5 text-sm font-bold text-[#1C2B24] group-hover:text-[#1F6F54] transition-colors line-clamp-1">
                  {rep.title}
                </div>
                <div className="mt-0.5 text-xs text-[#55685E] tabular-nums">
                  {formatDate(rep.created_at)} · {rep.support_count} dukungan warga
                </div>
              </Link>
            </li>
          ))
        )}
      </ul>

      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE4DB]">
        <span className="text-xs text-[#43544B]">
          Riwayat status dilengkapi nama aktor &amp; waktu pencatatan.
        </span>
        <KineticLink href="/transparency" label="Semua Jejak Transparansi" tone="light" />
      </div>
    </div>,
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3]">
      <ScrollProgressRail
        waypoints={[
          { id: "hero-stage", label: "Denyut Ekosistem" },
          { id: "bukti-dampak", label: "Galeri Horizontal" },
          { id: "arsitektur-modul", label: "Modul Interaktif" },
          { id: "uji-peran", label: "Uji Peran" },
        ]}
      />
      <PublicNavbar />

      <main id="main-content" className="flex-1 civic-page-mount">
        {/* [ 00 ] Editorial Sculptural Hero + Living Telemetry Asymmetric Stage */}
        <section
          id="hero-stage"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-10 space-y-9"
        >
          <StudioSectionHead
            index="00"
            label="Ekosistem Sipil Gotong Royong"
            meta="Semarang Pilot · 2027"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-8">
              <MaskedHeadline
                immediate
                text="Dari Laporan Warga Menuju Aksi Gotong Royong."
                as="h1"
                className="text-4xl sm:text-6xl lg:text-[4.2rem] font-extrabold tracking-[-0.035em] text-[#1C2B24] leading-[1.04]"
              />
            </div>

            <RevealStage variant="slide-up" delayMs={120} className="lg:col-span-4 space-y-5">
              <p className="text-sm sm:text-base text-[#43544B] leading-relaxed">
                CIVORA menghubungkan warga, komunitas, kampus, relawan, dan instansi mitra agar
                setiap keluhan publik berubah menjadi solusi lapangan yang terdokumentasi utuh.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <KineticLink
                  href="/dashboard/reports/new"
                  label="Laporkan Permasalahan"
                  tone="primary"
                  size="lg"
                />
                <Link
                  href="/community"
                  className="civic-studio-link gap-1.5 text-sm font-bold text-[#1C2B24] min-h-11"
                >
                  <span>Jelajahi Action Network</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </RevealStage>
          </div>

          {/* Asymmetrical Organic Leaf Dark Stage with zero internal sub-boxes */}
          <RevealStage variant="arch-unfold" delayMs={180}>
            <div className="civic-stage-dark shape-leaf p-6 sm:p-8 lg:p-10 space-y-7 shadow-[0_32px_70px_-30px_rgba(28,43,36,0.42)]">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/15">
                <div className="flex flex-wrap items-center gap-3">
                  {loading ? (
                    <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-[#D8E6DD]">
                      Memuat Telemetri...
                    </span>
                  ) : apiUnavailable ? (
                    <span className="rounded-full bg-[#FDF2E6] px-3 py-1 text-xs font-bold text-[#9A4F0C]">
                      API Offline
                    </span>
                  ) : (
                    <span className="relative inline-flex items-center gap-2 rounded-full bg-[#1F6F54] px-3.5 py-1 text-xs font-semibold text-white">
                      <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                        <span className="civic-beacon-ring absolute inline-flex h-full w-full rounded-full bg-[#F28C38]" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#F28C38]" />
                      </span>
                      Data Aktif
                    </span>
                  )}
                  <span className="text-xs sm:text-sm text-[#CDE7D8] font-medium">
                    Pilot Kota Semarang (Data Simulasi Techcomfest 2027)
                  </span>
                </div>

                <div
                  role="tablist"
                  aria-label="Mode tampilan panggung utama"
                  className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-white/8 p-1.5 border border-white/10"
                >
                  {[
                    { id: "pulse" as const, label: "01 · Denyut Kota" },
                    { id: "compare" as const, label: "02 · Before / After" },
                    { id: "map" as const, label: "03 · Peta Masalah" },
                  ].map((opt) => {
                    const active = heroLens === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setHeroLens(opt.id)}
                        className={`px-3.5 min-h-9 rounded-full text-xs font-semibold transition-all ${
                          active
                            ? "bg-[#F28C38] text-[#1C2B24] font-bold shadow-xs"
                            : "text-[#D8E6DD] hover:text-white hover:bg-white/10"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {apiUnavailable ? (
                <div className="shape-chamfer bg-[#FDF2E6] text-[#1C2B24] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-[#9A4F0C] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-1">
                      <h2 className="text-base font-bold text-[#1C2B24]">
                        Layanan Backend Lokal Belum Terhubung
                      </h2>
                      <p className="text-xs sm:text-sm text-[#43544B] leading-relaxed max-w-2xl">
                        Jalankan server API pada port 8080 untuk memuat metrik real-time, titik peta
                        Semarang, serta perbandingan dokumentasi lapangan.
                      </p>
                    </div>
                  </div>
                  <Button size="md" variant="secondary" onClick={loadHomeData} className="shrink-0 rounded-full">
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                    Muat Ulang Data
                  </Button>
                </div>
              ) : heroLens === "pulse" ? (
                <div className="space-y-7">
                  {/* Open hairline-divided stage instead of nested cards */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-5 flex flex-col sm:flex-row items-center gap-5 lg:border-r lg:border-white/12 lg:pr-6">
                      <ResolutionGauge percent={kpis ? kpis.resolution_rate_percent : null} />
                      <div className="space-y-1.5 text-center sm:text-left">
                        <div className="text-base font-bold text-white leading-snug">
                          {kpis
                            ? `${kpis.resolved_reports} dari ${kpis.verified_reports} laporan terverifikasi selesai`
                            : "Menghitung rasio penyelesaian..."}
                        </div>
                        <p className="text-xs text-[#D8E6DD] leading-relaxed">
                          Dihitung terbuka langsung dari basis data dengan rumus{" "}
                          <span className="font-semibold text-[#CDE7D8]">
                            (Resolved / Verified) x 100%
                          </span>
                          .
                        </p>
                      </div>
                    </div>

                    <div className="lg:col-span-7 grid grid-cols-3 gap-4 sm:gap-6 divide-x divide-white/12 tabular-nums">
                      <div className="pl-1 sm:pl-2">
                        <div className="text-xs font-medium text-[#CDE7D8]">Terverifikasi</div>
                        <div className="text-2xl sm:text-4xl font-extrabold text-white mt-1.5">
                          {kpis ? <CountUpValue value={kpis.verified_reports} /> : "..."}
                        </div>
                        <div className="text-[11px] sm:text-xs text-[#D8E6DD]/85 mt-1">
                          dari {kpis ? kpis.total_reports : "..."} laporan
                        </div>
                      </div>

                      <div className="pl-4 sm:pl-6">
                        <div className="text-xs font-medium text-[#CDE7D8]">Komunitas</div>
                        <div className="text-2xl sm:text-4xl font-extrabold text-white mt-1.5">
                          {kpis ? <CountUpValue value={kpis.active_communities} /> : "..."}
                        </div>
                        <div className="text-[11px] sm:text-xs text-[#D8E6DD]/85 mt-1">
                          mitra aktif
                        </div>
                      </div>

                      <div className="pl-4 sm:pl-6">
                        <div className="text-xs font-medium text-[#F28C38]">Jam Relawan</div>
                        <div className="text-2xl sm:text-4xl font-extrabold text-[#CDE7D8] mt-1.5">
                          {kpis ? (
                            <CountUpValue value={kpis.total_volunteer_hours} decimals={1} suffix="j" />
                          ) : (
                            "..."
                          )}
                        </div>
                        <div className="text-[11px] sm:text-xs text-[#D8E6DD]/85 mt-1">
                          {kpis ? `${kpis.volunteer_attendances} kehadiran` : "kontribusi"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Network Callout Ribbon */}
                  <div className="shape-leaf-flip bg-[#FAF8F3] text-[#1C2B24] p-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs sm:text-sm leading-relaxed flex items-center gap-2.5">
                      <Compass className="w-4 h-4 text-[#1F6F54] shrink-0" aria-hidden="true" />
                      <span>
                        <strong className="font-bold text-[#1F6F54] mr-1.5">CIVORA Action Network:</strong>
                        {kpis
                          ? `${kpis.action_network_linked} isu publik terhubung langsung ke aksi kolaboratif.`
                          : "Menghubungkan laporan terverifikasi ke aksi komunitas."}
                      </span>
                    </div>
                    <KineticLink href="/transparency" label="Audit Publik" tone="accent" />
                  </div>
                </div>
              ) : heroLens === "compare" ? (
                currentShowcase ? (
                  <div className="text-[#1C2B24]">
                    <BeforeAfterCard
                      impact={currentShowcase.impact}
                      activity={currentShowcase.activity}
                      linkedReport={currentShowcase.linked_report}
                    />
                  </div>
                ) : (
                  <div className="rounded-2xl bg-white/8 p-8 text-center text-sm text-[#D8E6DD]">
                    Dokumentasi Before/After sedang dimuat...
                  </div>
                )
              ) : (
                <div className="space-y-3">
                  <div className="shape-chamfer overflow-hidden bg-white">
                    <CivicMap markers={mapMarkers} heightClass="h-[340px]" />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#CDE7D8]">
                    <span>Menampilkan {mapMarkers.length} titik koordinat aktif di Kota Semarang.</span>
                    <KineticLink href="/issues" label="Buka Peta & Filter Lengkap" tone="accent" />
                  </div>
                </div>
              )}
            </div>
          </RevealStage>

          {/* Dual Ambient Gotong Royong Ticker with Pause Toggle */}
          <div
            className="civic-marquee-wrap rounded-full bg-white border border-[#DCE4DB] pl-2 pr-4 py-1.5 flex items-center gap-3 overflow-hidden"
            data-paused={tickerPaused ? "true" : "false"}
          >
            <button
              type="button"
              onClick={() => setTickerPaused(!tickerPaused)}
              aria-label={tickerPaused ? "Putar aliran aktivitas" : "Jeda aliran aktivitas"}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#1C2B24] text-white px-3.5 min-h-9 text-xs font-semibold hover:bg-[#1F6F54] transition-colors"
            >
              {tickerPaused ? (
                <>
                  <Play className="w-3 h-3 text-[#F28C38]" aria-hidden="true" />
                  <span>Putar</span>
                </>
              ) : (
                <>
                  <Pause className="w-3 h-3 text-[#F28C38]" aria-hidden="true" />
                  <span>Jeda</span>
                </>
              )}
            </button>

            <div className="overflow-hidden flex-1">
              <div className="civic-marquee-track items-center gap-8 text-xs font-medium text-[#43544B] tabular-nums">
                {[...tickerEntries, ...tickerEntries].map((item, idx) => (
                  <span key={`${item}-${idx}`} className="inline-flex items-center gap-2.5 whitespace-nowrap">
                    <span className="w-2 h-2 rounded-full bg-[#F28C38]" aria-hidden="true" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* [ 01 ] Pinned Horizontal Scroll Gallery Showcase */}
        <HorizontalScrollShowcase
          id="bukti-dampak"
          eyebrow="[ 01 ] Eksplorasi Horizontal Bukti & Peta"
          title="Setiap Laporan Menutup Siklus dengan Bukti Nyata."
          subtitle="Scroll vertikal atau klik kontrol di kanan untuk meluncur secara horizontal menembus dokumentasi Before/After, antrean komunitas, peta Semarang, dan log audit."
          slideLabels={["Before / After", "Action Network", "Peta Semarang", "Log Aktivitas"]}
        >
          {horizontalSlides}
        </HorizontalScrollShowcase>

        {/* [ 02 ] Dark Architectural Module Selector + Clip-Wipe Stage */}
        <section id="arsitektur-modul" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="civic-stage-dark shape-leaf-flip p-6 sm:p-10 lg:p-14 space-y-12">
            <StudioSectionHead
              index="02"
              label="Arsitektur Modul & Siklus Kerja"
              meta="6 Modul Terpadu"
              dark
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-6 space-y-4">
                <MaskedHeadline
                  text="Enam Modul Saling Terhubung Tanpa Sekat Birokrasi."
                  as="h2"
                  className="text-2xl sm:text-3xl font-bold text-white leading-tight pb-2"
                />

                <div
                  role="tablist"
                  aria-label="Daftar modul ekosistem CIVORA"
                  className="divide-y divide-white/12 border-y border-white/12"
                >
                  {ECOSYSTEM_MODULES.map((mod, idx) => {
                    const selected = idx === activeModuleIdx;
                    return (
                      <button
                        key={mod.id}
                        id={`tab-${mod.id}`}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-controls={`panel-${mod.id}`}
                        onClick={() => setActiveModuleIdx(idx)}
                        onKeyDown={(e) => handleModuleKeyDown(e, idx)}
                        className={`w-full py-4 px-4 rounded-2xl flex items-center justify-between gap-4 text-left transition-all duration-300 ${
                          selected
                            ? "bg-white/12 text-white pl-6"
                            : "text-[#D8E6DD]/70 hover:text-white hover:bg-white/5 hover:pl-5"
                        }`}
                      >
                        <div className="flex items-baseline gap-4 min-w-0">
                          <span
                            className={`text-xs font-bold tabular-nums shrink-0 ${
                              selected ? "text-[#F28C38]" : "text-[#CDE7D8]/70"
                            }`}
                          >
                            {mod.code}
                          </span>
                          <span className="text-lg sm:text-xl font-bold tracking-tight truncate">
                            {mod.name}
                          </span>
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 transition-transform duration-300 ${
                            selected ? "text-[#F28C38] translate-x-1" : "text-white/35"
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Arch-Topped Stage Panel that transitions on selection */}
              <div className="lg:col-span-6 lg:sticky lg:top-24">
                <div
                  key={currentModule.id}
                  id={`panel-${currentModule.id}`}
                  role="tabpanel"
                  aria-labelledby={`tab-${currentModule.id}`}
                  className="shape-arch-soft civic-page-mount bg-[#FAF8F3] text-[#1C2B24] p-7 sm:p-10 space-y-6 shadow-2xl"
                >
                  <div className="flex items-start justify-between gap-4 pt-2">
                    <div className="space-y-1.5">
                      <span className="inline-flex items-center gap-2 rounded-full bg-[#CDE7D8] px-3 py-1 text-xs font-bold text-[#1C2B24]">
                        {currentModule.code} · {currentModule.name}
                      </span>
                      <h3 className="text-2xl font-extrabold text-[#1C2B24] leading-snug pt-1">
                        {currentModule.title}
                      </h3>
                    </div>
                    <div className="shape-leaf w-12 h-12 bg-[#1F6F54] text-[#F28C38] flex items-center justify-center shrink-0">
                      <CurrentModuleIcon className="w-6 h-6" aria-hidden={true} />
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-[#43544B] leading-relaxed">
                    {currentModule.summary}
                  </p>

                  <ul className="space-y-3 pt-4 border-t border-[#DCE4DB]">
                    {currentModule.highlights.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm text-[#1C2B24]">
                        <CheckCircle2
                          className="w-4 h-4 text-[#1F6F54] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <KineticLink href={currentModule.href} label={currentModule.ctaLabel} tone="primary" />
                    <Link
                      href="/about"
                      className="civic-studio-link text-sm font-bold text-[#1C2B24] min-h-10"
                    >
                      Lihat Arsitektur Lengkap
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Interactive Connected 4-Stage Rail (Non-Boxy Progress Stepper) */}
            <div className="pt-8 border-t border-white/15 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#CDE7D8]">
                  Alur Siklus Tertutup Ekosistem (Klik Tahap Untuk Fokus)
                </div>
                <div className="flex items-center gap-1.5">
                  {WORKFLOW_STAGES.map((st, i) => (
                    <button
                      key={st.step}
                      type="button"
                      onClick={() => setActiveStageIdx(i)}
                      aria-label={`Fokus Tahap ${st.step}`}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        activeStageIdx === i ? "w-8 bg-[#F28C38]" : "w-2 bg-white/30 hover:bg-white/60"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {WORKFLOW_STAGES.map((stage, idx) => {
                  const focused = activeStageIdx === idx;
                  return (
                    <li
                      key={stage.step}
                      className={`border-t pt-4 transition-all duration-300 ${
                        focused ? "border-[#F28C38] opacity-100" : "border-white/15 opacity-75 hover:opacity-100"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveStageIdx(idx)}
                        className="text-left space-y-2 w-full"
                      >
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${
                            focused ? "bg-[#F28C38] text-[#1C2B24]" : "bg-white/10 text-[#CDE7D8]"
                          }`}
                        >
                          Tahap {stage.step}
                        </span>
                        <h3 className="text-base font-bold text-white">{stage.title}</h3>
                        <p className="text-xs text-[#D8E6DD] leading-relaxed">{stage.desc}</p>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>

        {/* [ 03 ] Zero-Box Open Editorial Role Invitation Band */}
        <section id="uji-peran" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-6 space-y-12">
          <StudioSectionHead
            index="03"
            label="Uji Alur Lengkap Lintas Peran"
            meta="Demonstrasi 5 Menit"
          />

          <RevealStage variant="slide-up" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#1C2B24] leading-[1.08]">
                Coba Siklus End-to-End CIVORA dalam Lima Menit.
              </h2>
              <p className="text-sm sm:text-base text-[#43544B] leading-relaxed max-w-2xl">
                Gunakan akun simulasi 1-klik untuk menguji perjalanan lengkap mulai dari pelaporan
                warga, verifikasi moderator, aktivasi aksi komunitas, hingga bukti Before/After.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-3">
              <KineticLink href="/login" label="Buka Portal Demo 1-Klik" tone="accent" size="lg" />
              <KineticLink href="/register" label="Daftar Akun Warga" tone="light" size="lg" />
            </div>
          </RevealStage>

          {/* Zero 4-card boxes: open hairline ledger rows with distinct silhouette icons */}
          <ul className="border-t border-[#DCE4DB] divide-y divide-[#DCE4DB]">
            {[
              {
                num: "01",
                icon: ShieldCheck,
                shape: "shape-leaf bg-[#1F6F54] text-[#CDE7D8]",
                role: "Warga & Relawan",
                detail: "Buat laporan berpeta, cek duplikat 400m, beri dukungan, dan daftar relawan.",
                href: "/login",
              },
              {
                num: "02",
                icon: Users,
                shape: "shape-chamfer bg-[#F28C38] text-[#1C2B24]",
                role: "Komunitas & Kampus",
                detail: "Konversi laporan Action Network jadi kegiatan serta unggah foto Before/After.",
                href: "/community",
              },
              {
                num: "03",
                icon: HandHeart,
                shape: "rounded-full bg-[#CDE7D8] text-[#1C2B24]",
                role: "Mitra Instansi (Simulasi)",
                detail: "Terima eskalasi laporan teknis, perbarui progres, dan balas usulan warga.",
                href: "/voice",
              },
              {
                num: "04",
                icon: BarChart3,
                shape: "shape-leaf-flip bg-[#1C2B24] text-[#F28C38]",
                role: "Administrator Platform",
                detail: "Verifikasi organisasi baru, moderasi laporan, dan pantau log audit.",
                href: "/transparency",
              },
            ].map((item) => {
              const RoleIcon = item.icon;
              return (
                <li key={item.role}>
                  <Link
                    href={item.href}
                    className="civic-ruled-row group py-5 px-3 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                  >
                    <div className="flex items-center gap-4 sm:gap-6">
                      <span className="text-xs font-extrabold text-[#1F6F54] tabular-nums w-6">
                        {item.num}
                      </span>
                      <span className={`w-11 h-11 flex items-center justify-center shrink-0 ${item.shape}`}>
                        <RoleIcon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <div>
                        <div className="text-base sm:text-lg font-extrabold text-[#1C2B24] group-hover:text-[#1F6F54] transition-colors">
                          {item.role}
                        </div>
                        <p className="text-xs sm:text-sm text-[#43544B] leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1C2B24] shrink-0 pl-10 sm:pl-0">
                      <span>Masuk Jalur</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </main>

      <Footer />
    </div>
  );
}
