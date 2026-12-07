import { Actionability, ReportStatus } from "./types";

export const STATUS_LABELS: Record<ReportStatus, string> = {
  submitted: "Dikirim",
  under_review: "Sedang Ditinjau",
  verified: "Terverifikasi",
  forwarded_to_authority: "Diteruskan ke Instansi",
  in_progress: "Dalam Penanganan",
  resolved: "Selesai",
  rejected: "Ditolak / Perlu Revisi",
};

export const ACTIONABILITY_LABELS: Record<Actionability, string> = {
  unclassified: "Belum Diklasifikasi",
  authority_only: "Kewenangan Instansi",
  community_solvable: "Aksi Komunitas",
  hybrid: "Kolaborasi Hybrid",
};

export const URGENCY_LABELS: Record<string, string> = {
  low: "Rendah",
  medium: "Sedang",
  high: "Tinggi",
  critical: "Kritis",
};

export const PROPOSAL_STATUS_LABELS: Record<string, string> = {
  open: "Terbuka",
  under_review: "Ditinjau",
  responded: "Ditanggapi Mitra",
  adopted: "Diadopsi Program",
  archived: "Diarsipkan",
};

export const ORG_TYPE_LABELS: Record<string, string> = {
  community: "Komunitas Warga",
  educational: "Institusi Pendidikan",
  authority: "Instansi Mitra",
};

export function formatDate(iso?: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function safeParseJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}
