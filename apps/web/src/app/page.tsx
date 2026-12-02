"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity as ActivityIcon,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Compass,
  FileWarning,
  HandHeart,
  MapPin,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { PublicNavbar } from "@/components/civora/PublicNavbar";
import { Footer } from "@/components/civora/Footer";
import { CivicMap, MapMarkerPoint } from "@/components/civora/CivicMap";
import { BeforeAfterCard } from "@/components/civora/BeforeAfterCard";
import {
  ActionabilityBadge,
  Button,
  SimulationBanner,
  StatusBadge,
} from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api";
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

export default function HomePage() {
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [actionItems, setActionItems] = useState<ActionNetworkItem[]>([]);
  const [recentReports, setRecentReports] = useState<Report[]>([]);
  const [showcases, setShowcases] = useState<TransparencyFeed["impact_showcase"]>([]);

  useEffect(() => {
    apiFetch<AnalyticsOverview>("/api/v1/analytics/overview")
      .then((r) => setAnalytics(r.data))
      .catch(() => {});
    apiFetch<ActionNetworkItem[]>("/api/v1/action-network")
      .then((r) => setActionItems(r.data.slice(0, 3)))
      .catch(() => {});
    apiFetch<Report[]>("/api/v1/reports?limit=4")
      .then((r) => setRecentReports(r.data))
      .catch(() => {});
    apiFetch<TransparencyFeed>("/api/v1/transparency/feed")
      .then((r) => setShowcases(r.data.impact_showcase?.slice(0, 2) || []))
      .catch(() => {});
  }, []);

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

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F2]">
      <PublicNavbar />

      <main className="flex-1">
        {/* Asymmetric Editorial Split Hero */}
        <section className="relative border-b border-[#E2E9E6] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F4F1] border border-[#70B7A5]/60 px-3.5 py-1.5 text-xs font-semibold text-[#153B50]">
                  <Sparkles className="w-3.5 h-3.5 text-[#167D83]" />
                  Techcomfest 2027 · Smart Governance &amp; Public Service
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#153B50] leading-[1.12]">
                  Dari Laporan Warga Menuju Aksi Kolaboratif yang Terukur.
                </h1>

                <p className="text-base sm:text-lg text-[#586970] leading-relaxed max-w-2xl">
                  CIVORA menghubungkan warga, pemerintah, komunitas, institusi pendidikan, dan
                  relawan dalam satu ekosistem sipil. Bukan sekadar menyampaikan keluhan,
                  melainkan merubah masalah publik menjadi solusi bersama.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link href="/dashboard/reports/new">
                    <Button variant="primary" size="lg" className="rounded-full px-6">
                      Laporkan Permasalahan
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link href="/community">
                    <Button variant="outline" size="lg" className="rounded-full px-6">
                      Jelajahi Action Network
                    </Button>
                  </Link>
                </div>

                <div className="pt-2">
                  <SimulationBanner compact />
                </div>
              </div>

              {/* Right Column: Double-Bezel Live Civic Action Pulse Card */}
              <div className="lg:col-span-5">
                <div className="civic-shell-outer">
                  <div className="civic-shell-inner p-6 space-y-5">
                    <div className="flex items-center justify-between border-b border-[#E2E9E6] pb-4">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#167D83]">
                          Live Ecosystem Pulse
                        </div>
                        <h2 className="text-lg font-bold text-[#172D38] mt-0.5">
                          Wilayah Pilot Kota Semarang
                        </h2>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF6F0] border border-[#27845B]/30 px-2.5 py-1 text-xs font-semibold text-[#27845B]">
                        <span className="w-2 h-2 rounded-full bg-[#27845B]" />
                        Aktif
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5 tabular-nums">
                      <div className="rounded-xl bg-[#F4F6F2] p-4 border border-[#E2E9E6]">
                        <div className="text-xs text-[#586970]">Laporan Terverifikasi</div>
                        <div className="text-2xl font-extrabold text-[#153B50] mt-1">
                          {kpis ? kpis.verified_reports : "—"}
                        </div>
                        <div className="text-[11px] text-[#167D83] mt-0.5">
                          dari {kpis ? kpis.total_reports : "—"} masuk
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#F4F6F2] p-4 border border-[#E2E9E6]">
                        <div className="text-xs text-[#586970]">Tingkat Penyelesaian</div>
                        <div className="text-2xl font-extrabold text-[#27845B] mt-1">
                          {kpis ? `${kpis.resolution_rate_percent}%` : "—"}
                        </div>
                        <div className="text-[11px] text-[#586970] mt-0.5">
                          {kpis ? `${kpis.resolved_reports} selesai` : "Menghitung..."}
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#F4F6F2] p-4 border border-[#E2E9E6]">
                        <div className="text-xs text-[#586970]">Komunitas Terverifikasi</div>
                        <div className="text-2xl font-extrabold text-[#153B50] mt-1">
                          {kpis ? kpis.active_communities : "—"}
                        </div>
                        <div className="text-[11px] text-[#586970] mt-0.5">
                          Komunitas &amp; Kampus
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#F4F6F2] p-4 border border-[#E2E9E6]">
                        <div className="text-xs text-[#586970]">Kontribusi Relawan</div>
                        <div className="text-2xl font-extrabold text-[#167D83] mt-1">
                          {kpis ? `${kpis.total_volunteer_hours}j` : "—"}
                        </div>
                        <div className="text-[11px] text-[#586970] mt-0.5">
                          {kpis ? `${kpis.volunteer_attendances} kehadiran` : "Tercatat"}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#153B50] text-white p-4 flex items-center justify-between gap-3">
                      <div className="text-xs leading-relaxed">
                        <span className="font-semibold text-[#70B7A5] block">
                          CIVORA Action Network
                        </span>
                        {kpis
                          ? `${kpis.action_network_linked} isu publik terhubung langsung ke aksi komunitas.`
                          : "Menghubungkan laporan terverifikasi ke aksi komunitas."}
                      </div>
                      <Link href="/transparency" className="shrink-0">
                        <Button
                          size="sm"
                          className="bg-[#70B7A5] text-[#172D38] hover:bg-[#5ea794] font-semibold"
                        >
                          Audit
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Signature Innovation: CIVORA Action Network Flow */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <div className="text-xs font-bold uppercase tracking-widest text-[#167D83]">
                Signature Innovation
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#153B50]">
                CIVORA Action Network: Issue-to-Action
              </h2>
              <p className="text-sm sm:text-base text-[#586970]">
                Setiap laporan yang terverifikasi diklasifikasikan berdasarkan jalur penyelesaian:
                ditangani instansi berwenang, digerakkan oleh komunitas &amp; relawan, atau kolaborasi hybrid.
              </p>
            </div>
            <Link href="/community">
              <Button variant="outline">
                Lihat Semua Peluang Aksi
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                step: "01",
                title: "Problems Identified",
                desc: "Warga melaporkan masalah + lokasi peta + foto, dengan deteksi potensi duplikat.",
              },
              {
                step: "02",
                title: "Verified & Routed",
                desc: "Moderator memverifikasi fakta & menandai kelayakan aksi komunitas atau instansi.",
              },
              {
                step: "03",
                title: "Collective Action",
                desc: "Komunitas & kampus membuka kegiatan relawan yang tertaut langsung ke laporan.",
              },
              {
                step: "04",
                title: "Verified Impact",
                desc: "Foto Before/After & jam relawan menutup laporan di timeline transparansi publik.",
              },
            ].map((item) => (
              <div key={item.step} className="civic-card p-5 space-y-2.5">
                <span className="inline-flex rounded-lg bg-[#E8F4F1] text-[#153B50] font-bold text-xs px-2.5 py-1 tabular-nums">
                  Tahap {item.step}
                </span>
                <h3 className="text-base font-bold text-[#172D38]">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[#586970] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          {actionItems.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {actionItems.map((item) => (
                <div key={item.report.id} className="civic-card civic-card-hover p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#167D83] tabular-nums">
                        {item.report.tracking_code}
                      </span>
                      <ActionabilityBadge actionability={item.report.actionability} />
                    </div>
                    <h3 className="text-base font-bold text-[#172D38] leading-snug">
                      {item.report.title}
                    </h3>
                    <p className="text-xs text-[#586970] line-clamp-2">
                      {item.report.description}
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-[#586970]">
                      <MapPin className="w-3.5 h-3.5 text-[#167D83] shrink-0" />
                      <span className="truncate">{item.report.address_text}</span>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-[#E2E9E6] flex items-center justify-between gap-2">
                    <StatusBadge status={item.report.status} />
                    <Link
                      href={`/issues/${item.report.id}`}
                      className="text-xs font-semibold text-[#153B50] hover:text-[#167D83] inline-flex items-center gap-1"
                    >
                      Detail <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Live Map & Feed Preview */}
        <section className="bg-white border-y border-[#E2E9E6] py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-widest text-[#167D83]">
                  Geospatial Visibility
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#153B50]">
                  Peta Sebaran Isu &amp; Progres Wilayah
                </h2>
              </div>
              <Link href="/issues">
                <Button variant="secondary" size="sm">
                  Buka Peta &amp; Daftar Lengkap
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <CivicMap markers={mapMarkers} heightClass="h-[400px]" />
              </div>
              <div className="lg:col-span-5 space-y-3">
                {recentReports.map((rep) => (
                  <Link
                    key={rep.id}
                    href={`/issues/${rep.id}`}
                    className="block civic-card civic-card-hover p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#167D83] tabular-nums">
                        {rep.tracking_code}
                      </span>
                      <StatusBadge status={rep.status} />
                    </div>
                    <h3 className="text-sm font-bold text-[#172D38] line-clamp-1">{rep.title}</h3>
                    <div className="flex items-center justify-between text-xs text-[#586970]">
                      <span className="truncate">{rep.region?.name}</span>
                      <span className="tabular-nums font-medium">{rep.support_count} dukungan</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Completed Before/After Impact Showcase */}
        {showcases.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-widest text-[#27845B]">
                  Bukti Dampak Nyata
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#153B50]">
                  Dokumentasi Sebelum &amp; Sesudah Aksi
                </h2>
              </div>
              <Link href="/transparency">
                <Button variant="outline" size="sm">
                  Lihat Semua Jejak Transparansi
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {showcases.map((item) => (
                <BeforeAfterCard
                  key={item.impact.id}
                  impact={item.impact}
                  activity={item.activity}
                  linkedReport={item.linked_report}
                />
              ))}
            </div>
          </section>
        )}

        {/* 6 Core Modules Bento Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-20 space-y-8">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-bold uppercase tracking-widest text-[#167D83]">
              Arsitektur Ekosistem
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#153B50]">
              Enam Modul Terintegrasi dalam Satu Platform
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                href: "/issues",
                icon: FileWarning,
                code: "M1 · CIVORA REPORT",
                title: "Pelaporan & Pelacakan Isu",
                desc: "Laporkan masalah lengkap dengan koordinat peta, foto bukti, deteksi duplikat, dan 7 status transparan.",
              },
              {
                href: "/voice",
                icon: Megaphone,
                code: "M2 · CIVORA VOICE",
                title: "Aspirasi & Usulan Pembangunan",
                desc: "Sampaikan usulan solusi lingkungan, kumpulkan dukungan warga, dan pantau tanggapan pihak mitra.",
              },
              {
                href: "/services",
                icon: BookOpen,
                code: "M3 · CIVORA SERVICE",
                title: "Direktori Layanan Publik",
                desc: "Temukan syarat administrasi, prosedur, jam layanan, kontak resmi, beserta tanggal validasi sumber.",
              },
              {
                href: "/community",
                icon: Users,
                code: "M4 · CIVORA COMMUNITY",
                title: "Kolaborasi Komunitas & Relawan",
                desc: "Temukan komunitas terverifikasi, daftar kegiatan sosial dengan kuota real-time, dan catat kontribusi.",
              },
              {
                href: "/transparency",
                icon: CheckCircle2,
                code: "M5 · CIVORA TRANSPARENCY",
                title: "Akuntabilitas & Timeline Publik",
                desc: "Rekam jejak perubahan status permanen dan dokumentasi Before/After penyelesaian masalah.",
              },
              {
                href: "/transparency",
                icon: BarChart3,
                code: "M6 · CIVORA INSIGHT",
                title: "Intelijen Data Wilayah",
                desc: "Statistik kategori, rasio penyelesaian, median waktu respon, dan peta kebutuhan masyarakat.",
              },
            ].map((mod) => {
              const Icon = mod.icon;
              return (
                <Link key={mod.code} href={mod.href} className="civic-card civic-card-hover p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold tracking-wider text-[#167D83]">
                      {mod.code}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#E8F4F1] text-[#153B50] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-[#172D38]">{mod.title}</h3>
                  <p className="text-sm text-[#586970] leading-relaxed">{mod.desc}</p>
                </Link>
              );
            })}
          </div>

          <div className="civic-card p-6 sm:p-8 bg-[#153B50] text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#70B7A5]">
                <Compass className="w-4 h-4" />
                Siap Menguji Alur End-to-End CIVORA?
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                Masuk sebagai Warga, Komunitas, Mitra Instansi, atau Admin.
              </h3>
              <p className="text-sm text-white/80">
                Gunakan akun simulasi sekali klik untuk mencoba siklus lengkap Report → Verifikasi → Action Network → Impact.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href="/login">
                <Button className="bg-[#70B7A5] text-[#172D38] hover:bg-[#5ca593] font-semibold">
                  <HandHeart className="w-4 h-4" />
                  Buka Akun Demo
                </Button>
              </Link>
              <Link href="/about">
                <Button variant="outline" className="border-white/25 bg-white/10 text-white hover:bg-white/20">
                  <ActivityIcon className="w-4 h-4" />
                  Pelajari Konsep
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
