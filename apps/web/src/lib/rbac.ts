import { OrganizationMember, User } from "./types";

export type CivoraRoleId = "warga" | "komunitas" | "instansi" | "admin";

export type RbacCapabilityKey =
  | "createReport"
  | "voteProposal"
  | "joinVolunteer"
  | "manageCampaigns"
  | "verifyReportStatus"
  | "viewRegionalInsights"
  | "viewCityAnalytics"
  | "exportAudit"
  | "manageRbac";

export interface RbacCapabilityMeta {
  key: RbacCapabilityKey;
  label: string;
  scope: string;
}

export interface CivoraRoleMeta {
  id: CivoraRoleId;
  title: string;
  summary: string;
  tone: "neutral" | "success" | "info" | "warn";
}

export interface RbacAuditEntry {
  time: string;
  actor: string;
  action: string;
  status: string;
}

export const CIVORA_ROLES: CivoraRoleMeta[] = [
  {
    id: "warga",
    title: "Warga Pilot",
    summary: "Membuat laporan wilayah, mendukung aspirasi, mengajukan layanan, dan mendaftar aksi relawan.",
    tone: "neutral",
  },
  {
    id: "komunitas",
    title: "Komunitas Hijau",
    summary: "Mengelola kampanye warga, membuka shift relawan, membuat agenda komunitas, dan memantau analitik kecamatan.",
    tone: "success",
  },
  {
    id: "instansi",
    title: "Mitra Instansi",
    summary: "Memverifikasi disposisi laporan, memproses antrean layanan dinas, memperbarui progres proyek, dan ekspor audit.",
    tone: "info",
  },
  {
    id: "admin",
    title: "Admin Kota",
    summary: "Mengatur matriks RBAC, verifikasi organisasi, moderasi program, audit keamanan, serta tata kelola lintas dinas.",
    tone: "warn",
  },
];

export const RBAC_CAPABILITIES: RbacCapabilityMeta[] = [
  { key: "createReport", label: "Buat Laporan & Usulan Warga", scope: "Report & Voice" },
  { key: "voteProposal", label: "Dukung & Vote Aspirasi Warga", scope: "CIVORA Voice" },
  { key: "joinVolunteer", label: "Daftar Relawan, Event & Komunitas", scope: "Community & Action" },
  { key: "manageCampaigns", label: "Kelola Kampanye, Shift Relawan & Agenda", scope: "Community & Action" },
  { key: "verifyReportStatus", label: "Verifikasi Disposisi Tiket & Antrean Layanan", scope: "Report & Services" },
  { key: "viewRegionalInsights", label: "Akses Analitik Kecamatan", scope: "Regional Insights" },
  { key: "viewCityAnalytics", label: "Akses Analitik Lintas Dinas", scope: "Insights Analytics" },
  { key: "exportAudit", label: "Kelola Progres & Ekspor Audit APBD", scope: "Transparency" },
  { key: "manageRbac", label: "Kelola Matriks Peran & Log Keamanan", scope: "Administration" },
];

export type RbacMatrix = Record<CivoraRoleId, Record<RbacCapabilityKey, boolean>>;

export const DEFAULT_RBAC_MATRIX: RbacMatrix = {
  warga: {
    createReport: true,
    voteProposal: true,
    joinVolunteer: true,
    manageCampaigns: false,
    verifyReportStatus: false,
    viewRegionalInsights: false,
    viewCityAnalytics: false,
    exportAudit: false,
    manageRbac: false,
  },
  komunitas: {
    createReport: true,
    voteProposal: true,
    joinVolunteer: true,
    manageCampaigns: true,
    verifyReportStatus: false,
    viewRegionalInsights: true,
    viewCityAnalytics: false,
    exportAudit: false,
    manageRbac: false,
  },
  instansi: {
    createReport: false,
    voteProposal: false,
    joinVolunteer: false,
    manageCampaigns: false,
    verifyReportStatus: true,
    viewRegionalInsights: true,
    viewCityAnalytics: true,
    exportAudit: true,
    manageRbac: false,
  },
  admin: {
    createReport: false,
    voteProposal: false,
    joinVolunteer: false,
    manageCampaigns: true,
    verifyReportStatus: true,
    viewRegionalInsights: true,
    viewCityAnalytics: true,
    exportAudit: true,
    manageRbac: true,
  },
};

const MATRIX_STORAGE_KEY = "civora_rbac_matrix_v1";
const AUDIT_STORAGE_KEY = "civora_rbac_audit_v1";

export function deriveRoleId(
  user: User | null | undefined,
  memberships: OrganizationMember[] = []
): CivoraRoleId {
  if (!user) return "warga";
  if (user.system_role === "admin") return "admin";
  const verifiedOrgs = memberships
    .map((m) => m.organization)
    .filter((o): o is NonNullable<typeof o> => Boolean(o && o.verification_status === "verified"));
  if (verifiedOrgs.some((o) => o.type === "authority")) return "instansi";
  if (verifiedOrgs.some((o) => o.type === "community" || o.type === "educational")) return "komunitas";
  return "warga";
}

export function getRoleMeta(roleId: CivoraRoleId): CivoraRoleMeta {
  return CIVORA_ROLES.find((r) => r.id === roleId) || CIVORA_ROLES[0];
}

export function loadRbacMatrix(): RbacMatrix {
  if (typeof window === "undefined") return DEFAULT_RBAC_MATRIX;
  try {
    const raw = window.localStorage.getItem(MATRIX_STORAGE_KEY);
    if (!raw) return DEFAULT_RBAC_MATRIX;
    const parsed = JSON.parse(raw) as Partial<RbacMatrix>;
    return {
      warga: { ...DEFAULT_RBAC_MATRIX.warga, ...(parsed.warga || {}) },
      komunitas: { ...DEFAULT_RBAC_MATRIX.komunitas, ...(parsed.komunitas || {}) },
      instansi: { ...DEFAULT_RBAC_MATRIX.instansi, ...(parsed.instansi || {}) },
      admin: { ...DEFAULT_RBAC_MATRIX.admin, ...(parsed.admin || {}), manageRbac: true },
    };
  } catch {
    return DEFAULT_RBAC_MATRIX;
  }
}

export function saveRbacMatrix(matrix: RbacMatrix): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(MATRIX_STORAGE_KEY, JSON.stringify(matrix));
  window.dispatchEvent(new CustomEvent("civora-rbac-updated"));
}

export function canRole(
  roleId: CivoraRoleId,
  cap: RbacCapabilityKey,
  matrix?: RbacMatrix
): boolean {
  const m = matrix || loadRbacMatrix();
  return Boolean(m[roleId]?.[cap]);
}

export const DASHBOARD_ROUTE_CAPABILITY: Record<string, RbacCapabilityKey | undefined> = {
  "/dashboard/reports/new": "createReport",
  "/dashboard/admin": "manageRbac",
};

export function canAccessDashboardPath(
  pathname: string,
  roleId: CivoraRoleId,
  matrix?: RbacMatrix
): boolean {
  const reqCap = DASHBOARD_ROUTE_CAPABILITY[pathname];
  if (!reqCap) return true;
  return canRole(roleId, reqCap, matrix);
}

const DEFAULT_RBAC_AUDIT: RbacAuditEntry[] = [
  {
    time: "Hari ini · 13.45 WIB",
    actor: "Administrator (Admin Kota)",
    action: "Kebijakan pemisahan kewenangan aktif untuk 4 peran wilayah pilot Semarang",
    status: "Diizinkan",
  },
  {
    time: "Hari ini · 13.10 WIB",
    actor: "Mitra Instansi Semarang",
    action: "Disposisi tiket CVR-2027-0004 ke tim PJU Dishub",
    status: "Diizinkan",
  },
  {
    time: "Hari ini · 11.20 WIB",
    actor: "Warga Pilot",
    action: "Permintaan akses panel Administration ditahan gerbang RBAC",
    status: "Dibatasi (403)",
  },
];

export function loadRbacAuditLog(): RbacAuditEntry[] {
  if (typeof window === "undefined") return DEFAULT_RBAC_AUDIT;
  try {
    const raw = window.localStorage.getItem(AUDIT_STORAGE_KEY);
    if (!raw) return DEFAULT_RBAC_AUDIT;
    const parsed = JSON.parse(raw) as RbacAuditEntry[];
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_RBAC_AUDIT;
  } catch {
    return DEFAULT_RBAC_AUDIT;
  }
}

export function appendRbacAuditLog(actor: string, action: string, status = "Diizinkan"): void {
  if (typeof window === "undefined") return;
  const current = loadRbacAuditLog();
  current.unshift({ time: "Baru saja", actor, action, status });
  window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(current.slice(0, 20)));
}
