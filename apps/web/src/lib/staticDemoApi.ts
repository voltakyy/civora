import type {
  ActionNetworkItem,
  Activity,
  ActivityImpactReport,
  AnalyticsOverview,
  Category,
  NotificationItem,
  Organization,
  OrganizationMember,
  Proposal,
  ProposalComment,
  PublicService,
  Region,
  Report,
  ReportComment,
  ReportMedia,
  ReportStatusLog,
  User,
} from "./types";

const SESSION_KEY = "civora_demo_session_email";
const SUPPORTED_REPORTS_KEY = "civora_demo_supported_reports";
const VOTED_PROPOSALS_KEY = "civora_demo_voted_proposals";
const REGISTERED_ACTS_KEY = "civora_demo_registered_acts";

const nowIso = "2026-12-02T06:00:00Z";

const regions: Region[] = [
  { id: "r1", name: "Kecamatan Tembalang", level: "district", center_lat: -7.0555, center_lng: 110.4401 },
  { id: "r2", name: "Kecamatan Pedurungan", level: "district", center_lat: -7.0068, center_lng: 110.4718 },
  { id: "r3", name: "Kecamatan Banyumanik", level: "district", center_lat: -7.0672, center_lng: 110.415 },
  { id: "r4", name: "Kecamatan Semarang Tengah", level: "district", center_lat: -6.9826, center_lng: 110.4128 },
];

const categories: Category[] = [
  { id: "c1", name: "Lingkungan & Kebersihan", slug: "lingkungan", scope: "report", icon: "leaf", color_hint: "#1F6F54" },
  { id: "c2", name: "Infrastruktur & Jalan", slug: "infrastruktur", scope: "report", icon: "construction", color_hint: "#1C2B24" },
  { id: "c3", name: "Drainase & Saluran Air", slug: "drainase", scope: "report", icon: "droplets", color_hint: "#1D5B6B" },
  { id: "c4", name: "Ruang Terbuka Hijau", slug: "rth", scope: "proposal", icon: "trees", color_hint: "#1F6F54" },
  { id: "c5", name: "Keselamatan Pejalan Kaki", slug: "pedestrian", scope: "proposal", icon: "shield", color_hint: "#F28C38" },
  { id: "c6", name: "Administrasi Kependudukan", slug: "dukcapil", scope: "service", icon: "book", color_hint: "#1F6F54" },
  { id: "c7", name: "Layanan Kesehatan & Lingkungan", slug: "kesehatan", scope: "service", icon: "heart", color_hint: "#1D5B6B" },
  { id: "c9", name: "Darurat & Infrastruktur Kota", slug: "darurat", scope: "service", icon: "shield", color_hint: "#163A70" },
  { id: "c8", name: "Gotong Royong Wilayah", slug: "gotong-royong", scope: "activity", icon: "users", color_hint: "#1F6F54" },
];

const orgs: Organization[] = [
  {
    id: "org-1",
    name: "Komunitas Hijau Tembalang",
    slug: "komunitas-hijau-tembalang",
    type: "community",
    description: "Komunitas warga pengelola taman, bank sampah, dan ruang hijau di Tembalang.",
    region_id: "r1",
    region: regions[0],
    verification_status: "verified",
    verification_note: "Terverifikasi sebagai mitra komunitas aktif",
    verified_at: nowIso,
    contact_email: "hijau@tembalang.org",
    website_url: "",
    is_simulated: true,
    created_at: nowIso,
  },
  {
    id: "org-2",
    name: "Unit Pengabdian Teknik UNDIP",
    slug: "unit-pengabdian-undip",
    type: "educational",
    description: "Kelompok mahasiswa penggerak rekayasa lingkungan dan edukasi kampung Tembalang.",
    region_id: "r1",
    region: regions[0],
    verification_status: "verified",
    verification_note: "Terverifikasi unit pengabdian kampus",
    verified_at: nowIso,
    contact_email: "pengabdian@kampus.example",
    website_url: "",
    is_simulated: true,
    created_at: nowIso,
  },
  {
    id: "org-3",
    name: "Relawan Peduli Sungai Semarang",
    slug: "peduli-sungai-semarang",
    type: "community",
    description: "Relawan normalisasi saluran, biopori, dan pemantauan drainase kampung.",
    region_id: "r3",
    region: regions[2],
    verification_status: "verified",
    verification_note: "Terverifikasi sebagai mitra komunitas aktif",
    verified_at: nowIso,
    contact_email: "sungai@semarang.example",
    website_url: "",
    is_simulated: true,
    created_at: nowIso,
  },
  {
    id: "org-4",
    name: "Mitra Layanan Infrastruktur Semarang (Simulasi)",
    slug: "mitra-infrastruktur-semarang",
    type: "authority",
    description: "Akun simulasi mitra instansi untuk uji alur eskalasi PJU dan jalan.",
    region_id: "r4",
    region: regions[3],
    verification_status: "verified",
    verification_note: "Simulasi Pilot Techcomfest 2027",
    verified_at: nowIso,
    contact_email: "dinas@civora.id",
    website_url: "",
    is_simulated: true,
    created_at: nowIso,
  },
];

const users: User[] = [
  {
    id: "u1",
    email: "warga@civora.id",
    full_name: "Raka Pratama",
    phone: "081234567801",
    bio: "Warga Tembalang yang aktif melaporkan isu lingkungan dan mengikuti aksi sosial akhir pekan.",
    avatar_url: "",
    system_role: "citizen",
    is_active: true,
    created_at: nowIso,
  },
  {
    id: "u2",
    email: "komunitas@civora.id",
    full_name: "Nabila Putri",
    phone: "081234567803",
    bio: "Koordinator Komunitas Hijau Tembalang.",
    avatar_url: "",
    system_role: "citizen",
    is_active: true,
    created_at: nowIso,
  },
  {
    id: "u3",
    email: "dinas@civora.id",
    full_name: "Hendra Wijaya",
    phone: "081234567804",
    bio: "Koordinator Uji Coba Mitra Layanan Infrastruktur (Simulasi Pilot).",
    avatar_url: "",
    system_role: "citizen",
    is_active: true,
    created_at: nowIso,
  },
  {
    id: "u4",
    email: "admin@civora.id",
    full_name: "Tim Moderasi CIVORA",
    phone: "081234567800",
    bio: "Administrator platform dan peninjau verifikasi organisasi.",
    avatar_url: "",
    system_role: "admin",
    is_active: true,
    created_at: nowIso,
  },
];

const membershipsByEmail: Record<string, OrganizationMember[]> = {
  "komunitas@civora.id": [
    {
      id: "mem-1",
      organization_id: "org-1",
      organization: orgs[0],
      user_id: "u2",
      member_role: "coordinator",
      joined_at: nowIso,
    },
  ],
  "dinas@civora.id": [
    {
      id: "mem-2",
      organization_id: "org-4",
      organization: orgs[3],
      user_id: "u3",
      member_role: "officer",
      joined_at: nowIso,
    },
  ],
};

const demoMediaMap: Record<string, ReportMedia[]> = {
  "rep-1": [
    { id: "m1", report_id: "rep-1", file_url: "/images/impact-before.jpg", stage: "before", caption: "Kondisi taman sebelum dibersihkan", created_at: nowIso },
    { id: "m2", report_id: "rep-1", file_url: "/images/impact-after.jpg", stage: "after", caption: "Hasil bersih bersama 24 relawan", created_at: nowIso },
  ],
  "rep-2": [
    { id: "m3", report_id: "rep-2", file_url: "/images/impact-before.jpg", stage: "before", caption: "Saluran sekunder tersumbat sedimen", created_at: nowIso },
    { id: "m4", report_id: "rep-2", file_url: "/images/prop-green.jpg", stage: "after", caption: "Aliran lancar setelah normalisasi", created_at: nowIso },
  ],
  "rep-3": [
    { id: "m6", report_id: "rep-3", file_url: "/images/prop-community.jpg", stage: "initial", caption: "Titik buang sampah liar tepi jalan", created_at: nowIso },
  ],
  "rep-4": [
    { id: "m5", report_id: "rep-4", file_url: "/images/report-pju.jpg", stage: "initial", caption: "3 titik PJU padam malam hari", created_at: nowIso },
  ],
};

const reportsState: Report[] = [
  {
    id: "rep-1",
    tracking_code: "CVR-2027-0001",
    reporter_id: "u1",
    category_id: "c1",
    category: categories[0],
    region_id: "r1",
    region: regions[0],
    title: "Penumpukan Sampah & Rumput Liar di Taman RW 04 Tembalang",
    description: "Taman bermain warga di RW 04 dipenuhi sampah plastik pasca hujan sehingga saluran tepi taman ikut tersumbat.",
    urgency: "high",
    status: "resolved",
    actionability: "community_solvable",
    latitude: -7.0538,
    longitude: 110.4392,
    address_text: "Taman Warga RW 04, Kel. Bulusan, Kec. Tembalang",
    is_anonymous: false,
    is_simulated: true,
    support_count: 28,
    verified_at: nowIso,
    resolved_at: nowIso,
    created_at: nowIso,
    updated_at: nowIso,
    media: demoMediaMap["rep-1"],
  },
  {
    id: "rep-2",
    tracking_code: "CVR-2027-0002",
    reporter_id: "u1",
    category_id: "c3",
    category: categories[2],
    region_id: "r3",
    region: regions[2],
    title: "Sedimentasi & Penyumbatan Saluran Sekunder Banyumanik",
    description: "Sedimen dan sampah daun menyumbat saluran sekunder Banyumanik saat hujan deras.",
    urgency: "high",
    status: "resolved",
    actionability: "hybrid",
    latitude: -7.0655,
    longitude: 110.4182,
    address_text: "Jl. Karangrejo Raya, Kec. Banyumanik",
    is_anonymous: false,
    is_simulated: true,
    support_count: 35,
    verified_at: nowIso,
    resolved_at: nowIso,
    created_at: nowIso,
    updated_at: nowIso,
    media: demoMediaMap["rep-2"],
  },
  {
    id: "rep-3",
    tracking_code: "CVR-2027-0003",
    reporter_id: "u1",
    category_id: "c1",
    category: categories[0],
    region_id: "r1",
    region: regions[0],
    title: "Lahan Kosong Tepi Jalan Mulawarman Jadi Titik Buang Sampah Liar",
    description: "Perlu pembersihan bersama dan papan edukasi larangan membuang sampah di bahu jalan Mulawarman Selatan.",
    urgency: "high",
    status: "verified",
    actionability: "community_solvable",
    latitude: -7.0612,
    longitude: 110.4438,
    address_text: "Jl. Mulawarman Selatan, Kec. Tembalang",
    is_anonymous: false,
    is_simulated: true,
    support_count: 19,
    verified_at: nowIso,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: "rep-4",
    tracking_code: "CVR-2027-0004",
    reporter_id: "u2",
    category_id: "c2",
    category: categories[1],
    region_id: "r4",
    region: regions[3],
    title: "Lampu jalan mati sepanjang 180m di Jl. Pandanaran",
    description: "Tiga tiang lampu penerangan jalan di koridor menuju Tugu Muda padam sejak empat malam terakhir.",
    urgency: "critical",
    status: "forwarded_to_authority",
    actionability: "authority_only",
    latitude: -6.9889,
    longitude: 110.4158,
    address_text: "Jl. Pandanaran KM 2, Mugassari, Semarang Tengah",
    is_anonymous: false,
    is_simulated: true,
    support_count: 47,
    verified_at: nowIso,
    created_at: nowIso,
    updated_at: nowIso,
    media: demoMediaMap["rep-4"],
  },
  {
    id: "rep-5",
    tracking_code: "CVR-2027-0005",
    reporter_id: "u1",
    category_id: "c1",
    category: categories[0],
    region_id: "r2",
    region: regions[1],
    title: "Area Bermain Balai RW Pedurungan Gersang Tanpa Peneduh",
    description: "Area berkumpul anak dan lansia di Balai RW 09 sangat terik pada siang hari dan membutuhkan penanaman pohon peneduh.",
    urgency: "medium",
    status: "in_progress",
    actionability: "hybrid",
    latitude: -7.0079,
    longitude: 110.4705,
    address_text: "Balai RW 09, Tlogosari Kulon, Pedurungan",
    is_anonymous: false,
    is_simulated: true,
    support_count: 22,
    verified_at: nowIso,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: "rep-6",
    tracking_code: "CVR-2027-0006",
    reporter_id: "u1",
    category_id: "c2",
    category: categories[1],
    region_id: "r4",
    region: regions[3],
    title: "Lubang Jalan Berbahaya di Simpang Lima Sisi Selatan",
    description: "Lubang aspal selebar 60cm berisiko membahayakan pengendara sepeda motor saat genangan.",
    urgency: "high",
    status: "verified",
    actionability: "authority_only",
    latitude: -6.9904,
    longitude: 110.4229,
    address_text: "Kawasan Simpang Lima Selatan, Semarang Tengah",
    is_anonymous: false,
    is_simulated: true,
    support_count: 31,
    verified_at: nowIso,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: "rep-7",
    tracking_code: "CVR-2027-0007",
    reporter_id: "u2",
    category_id: "c3",
    category: categories[2],
    region_id: "r2",
    region: regions[1],
    title: "Tutup Drainase Trotoar Tlogosari Bergeser & Berisiko",
    description: "Penutup beton drainase bergeser dari dudukan di jalur pejalan kaki.",
    urgency: "medium",
    status: "in_progress",
    actionability: "hybrid",
    latitude: -6.9985,
    longitude: 110.4648,
    address_text: "Jl. Tlogosari Raya II, Pedurungan",
    is_anonymous: false,
    is_simulated: true,
    support_count: 14,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: "rep-8",
    tracking_code: "CVR-2027-0008",
    reporter_id: "u1",
    category_id: "c1",
    category: categories[0],
    region_id: "r1",
    region: regions[0],
    title: "Bak Pilah Sampah Posyandu Bulusan Rusak Terbuka",
    description: "Bak pilah organik-anorganik di halaman Posyandu membutuhkan perbaikan ringan.",
    urgency: "low",
    status: "under_review",
    actionability: "community_solvable",
    latitude: -7.0581,
    longitude: 110.4452,
    address_text: "Posyandu Melati RW 02, Bulusan",
    is_anonymous: false,
    is_simulated: true,
    support_count: 9,
    created_at: nowIso,
    updated_at: nowIso,
  },
];

const impactReports: ActivityImpactReport[] = [
  {
    id: "imp-1",
    activity_id: "act-1",
    summary: "Berhasil membersihkan 420 kg sampah plastik dan daun serta membuka sumbatan saluran tepi taman RW 04 bersama 24 relawan.",
    attended_count: 24,
    total_volunteer_hours: 72,
    before_photo_url: "/images/impact-before.jpg",
    after_photo_url: "/images/impact-after.jpg",
    metrics_json: JSON.stringify({ waste_kg: 420, trees_planted: 8 }),
    published_at: nowIso,
  },
  {
    id: "imp-2",
    activity_id: "act-2",
    summary: "Normalisasi 320 meter saluran sekunder di Karangrejo bersama 19 relawan mahasiswa dan warga.",
    attended_count: 19,
    total_volunteer_hours: 66.5,
    before_photo_url: "/images/impact-before.jpg",
    after_photo_url: "/images/prop-green.jpg",
    metrics_json: JSON.stringify({ channel_m: 320 }),
    published_at: nowIso,
  },
];

const activitiesState: Activity[] = [
  {
    id: "act-1",
    organization_id: "org-1",
    organization: orgs[0],
    linked_report_id: "rep-1",
    linked_report: reportsState[0],
    category_id: "c8",
    region_id: "r1",
    region: regions[0],
    title: "Aksi Bersih & Revitalisasi Taman RW 04 Tembalang",
    description: "Pembersihan sampah, penataan area bermain anak, serta pembukaan aliran tepi taman.",
    start_at: nowIso,
    end_at: nowIso,
    latitude: -7.0538,
    longitude: 110.4392,
    location_name: "Taman RW 04 Bulusan, Tembalang",
    volunteer_quota: 25,
    registered_count: 24,
    status: "completed",
    is_simulated: true,
    created_at: nowIso,
    impact_report: impactReports[0],
  },
  {
    id: "act-2",
    organization_id: "org-3",
    organization: orgs[2],
    linked_report_id: "rep-2",
    linked_report: reportsState[1],
    category_id: "c8",
    region_id: "r3",
    region: regions[2],
    title: "Gotong Royong Normalisasi Saluran Sekunder Banyumanik",
    description: "Pengangkatan sedimen saluran dan pemasangan saringan sampah sederhana.",
    start_at: nowIso,
    end_at: nowIso,
    latitude: -7.0655,
    longitude: 110.4182,
    location_name: "Jl. Karangrejo Raya, Banyumanik",
    volunteer_quota: 20,
    registered_count: 19,
    status: "completed",
    is_simulated: true,
    created_at: nowIso,
    impact_report: impactReports[1],
  },
  {
    id: "act-open-1",
    organization_id: "org-1",
    organization: orgs[0],
    linked_report_id: "rep-3",
    linked_report: reportsState[2],
    category_id: "c8",
    region_id: "r1",
    region: regions[0],
    title: "Aksi Bersih Bahu Jalan Mulawarman Selatan",
    description: "Pembersihan sampah liar bersama relawan mahasiswa dan warga sekitar disertai pemasangan papan edukasi.",
    start_at: "2026-12-14T07:00:00Z",
    end_at: "2026-12-14T10:30:00Z",
    latitude: -7.0612,
    longitude: 110.4438,
    location_name: "Jl. Mulawarman Selatan",
    volunteer_quota: 30,
    registered_count: 14,
    status: "open",
    is_simulated: true,
    created_at: nowIso,
  },
  {
    id: "act-open-2",
    organization_id: "org-2",
    organization: orgs[1],
    linked_report_id: "rep-5",
    linked_report: reportsState[4],
    category_id: "c8",
    region_id: "r2",
    region: regions[1],
    title: "Penanaman Pohon Peneduh Balai RW 09 Tlogosari",
    description: "Penanaman 16 pohon tabebuya dan pembuatan area teduh untuk anak serta lansia.",
    start_at: "2026-12-19T07:30:00Z",
    end_at: "2026-12-19T11:00:00Z",
    latitude: -7.0079,
    longitude: 110.4705,
    location_name: "Balai RW 09 Tlogosari Kulon",
    volunteer_quota: 24,
    registered_count: 11,
    status: "open",
    is_simulated: true,
    created_at: nowIso,
  },
];

const proposalsState: Proposal[] = [
  {
    id: "prop-1",
    author_id: "u1",
    author: users[0],
    category_id: "c4",
    category: categories[3],
    region_id: "r1",
    region: regions[0],
    title: "Penghijauan Jalur Pedestrian & Sumur Resapan Tembalang",
    problem_context: "Area pedestrian menuju kampus sangat terik di siang hari dan minim daya serap air saat hujan.",
    proposed_solution: "Penanaman pohon peneduh berkala dan pemasangan 12 lubang biopori serta sumur resapan komunal.",
    expected_impact: "Menurunkan suhu permukaan trotoar dan mengurangi genangan ringan.",
    latitude: -7.054,
    longitude: 110.44,
    address_text: "Jl. Banjarsari Selatan, Tembalang",
    status: "open",
    support_count: 34,
    is_simulated: true,
    created_at: nowIso,
    comment_count: 2,
  },
  {
    id: "prop-2",
    author_id: "u2",
    author: users[1],
    category_id: "c5",
    category: categories[4],
    region_id: "r4",
    region: regions[3],
    title: "Reflektor Zebra Cross & Zona Selamat Sekolah Dasar Semarang Tengah",
    problem_context: "Beberapa zebra cross sekolah pudar saat jam berangkat pagi.",
    proposed_solution: "Pengecatan ulang marka ramah pejalan kaki dan penanda reflektif di titik penyeberangan sekolah.",
    expected_impact: "Meningkatkan visibilitas penyeberangan siswa SD pada jam sibuk pagi.",
    latitude: -6.985,
    longitude: 110.415,
    address_text: "Koridor Sekolah Semarang Tengah",
    status: "under_review",
    support_count: 27,
    is_simulated: true,
    created_at: nowIso,
    comment_count: 1,
  },
  {
    id: "prop-3",
    author_id: "u1",
    author: users[0],
    category_id: "c4",
    category: categories[3],
    region_id: "r2",
    region: regions[1],
    title: "Pojok Bank Sampah Terpadu & Komposter RW Pedurungan",
    problem_context: "Warga RW kesulitan mengolah sampah organik dapur secara kolektif.",
    proposed_solution: "Penyediaan unit komposter bersama dan jadwal setor mingguan bank sampah warga.",
    expected_impact: "Mengurangi volume sampah rumah tangga ke TPS hingga 25 persen.",
    latitude: -7.008,
    longitude: 110.471,
    address_text: "Tlogosari Kulon, Pedurungan",
    status: "responded",
    support_count: 21,
    is_simulated: true,
    created_at: nowIso,
    comment_count: 1,
  },
];

const proposalCommentsMap: Record<string, ProposalComment[]> = {
  "prop-1": [
    {
      id: "pc1",
      proposal_id: "prop-1",
      user_id: "u2",
      user: users[1],
      organization_id: "org-1",
      organization: orgs[0],
      body: "Komunitas Hijau Tembalang siap menyumbang 20 bibit pohon peneduh bila titik tanam disetujui warga.",
      is_official_response: true,
      created_at: nowIso,
    },
  ],
};

const servicesData: PublicService[] = [
  {
    id: "svc-1",
    category_id: "c6",
    category: categories[5],
    region_id: "r1",
    region: regions[0],
    name: "Aktivasi Identitas Kependudukan Digital (IKD)",
    agency_name: "Dinas Kependudukan & Pencatatan Sipil Kota Semarang",
    summary: "Layanan aktivasi KTP digital langsung di kantor kecamatan tanpa antre panjang.",
    requirements_json: JSON.stringify(["e-KTP fisik", "Email aktif", "Smartphone Android atau iOS"]),
    procedures_json: JSON.stringify(["Unduh aplikasi IKD resmi", "Isi NIK dan swafoto", "Pindai kode QR bersama petugas loket"]),
    operating_hours: "Senin sampai Jumat, 08.00 sampai 15.00 WIB",
    address_text: "Kantor Kec. Tembalang, Jl. Prof. Soedarto",
    latitude: -7.055,
    longitude: 110.44,
    official_contact: "(024) 6700001",
    external_url: "",
    source_name: "Portal Informasi Layanan Publik Semarang (Simulasi Pilot)",
    source_url: "",
    validation_status: "verified",
    last_verified_at: nowIso,
    is_simulated: true,
  },
  {
    id: "svc-2",
    category_id: "c7",
    category: categories[6],
    region_id: "r2",
    region: regions[1],
    name: "Layanan Bank Sampah & Penimbangan Rutin Warga",
    agency_name: "Unit Pengelola Lingkungan & Bank Sampah Pedurungan",
    summary: "Setoran sampah anorganik terpilah untuk tabungan lingkungan tingkat RW.",
    requirements_json: JSON.stringify(["Sampah terpilah bersih (plastik, kertas, logam)", "Buku tabungan nasabah RW"]),
    procedures_json: JSON.stringify(["Bawa pilahan pada hari jadwal", "Timbang bersama kader", "Catat saldo di buku atau akun warga"]),
    operating_hours: "Sabtu & Minggu, 07.30 sampai 11.30 WIB",
    address_text: "Balai RW 09 Tlogosari Kulon, Pedurungan",
    latitude: -7.007,
    longitude: 110.471,
    official_contact: "banksampah@pedurungan.example",
    external_url: "",
    source_name: "Direktori Kader Lingkungan Semarang (Simulasi Pilot)",
    source_url: "",
    validation_status: "verified",
    last_verified_at: nowIso,
    is_simulated: true,
  },
  {
    id: "svc-3",
    category_id: "c7",
    category: categories[6],
    region_id: "r3",
    region: regions[2],
    name: "Posyandu & Konsultasi Sanitasi Lingkungan Bulusan",
    agency_name: "Puskesmas Tembalang & Kader Kesehatan Wilayah",
    summary: "Pemeriksaan kesehatan keluarga sekaligus konsultasi jentik & sanitasi rumah.",
    requirements_json: JSON.stringify(["KTP/KK", "Buku KIA (untuk layanan ibu & balita)"]),
    procedures_json: JSON.stringify(["Daftar di meja registrasi kader", "Ikuti pemeriksaan rutin", "Konsultasi sanitasi lingkungan sekitar"]),
    operating_hours: "Selasa & Jumat, 08.00 sampai 12.00 WIB",
    address_text: "Balai Kelurahan Bulusan, Tembalang",
    latitude: -7.058,
    longitude: 110.444,
    official_contact: "(024) 7473002",
    external_url: "",
    source_name: "Panduan Layanan Kesehatan Kecamatan (Simulasi Pilot)",
    source_url: "",
    validation_status: "verified",
    last_verified_at: nowIso,
    is_simulated: true,
  },
  {
    id: "svc-4",
    category_id: "c9",
    category: categories[7],
    region_id: "r4",
    region: regions[3],
    name: "Layanan Tanggap Darurat & Pengaduan PJU 112",
    agency_name: "Dinas Perhubungan & Call Center 112 Semarang",
    summary: "Kanal cepat penanganan lampu jalan padam, pohon tumbang, dan genangan jalan protokol.",
    requirements_json: JSON.stringify(["Foto titik lokasi", "Koordinat atau patokan jalan terdekat", "Nomor kontak pelapor"]),
    procedures_json: JSON.stringify(["Kirim titik lokasi melalui portal atau hubungi 112", "Tim piket melakukan triase urgensi", "Unit lapangan bergerak maksimal 24 jam"]),
    operating_hours: "Siaga 24 Jam (Respon Cepat 112)",
    address_text: "Posko Terpadu Balaikota, Jl. Pemuda No. 148",
    latitude: -6.9826,
    longitude: 110.4128,
    official_contact: "112 (Bebas Pulsa)",
    external_url: "",
    source_name: "Pusat Kendali Darurat Kota Semarang (Simulasi Pilot)",
    source_url: "",
    validation_status: "verified",
    last_verified_at: nowIso,
    is_simulated: true,
  },
  {
    id: "svc-5",
    category_id: "c6",
    category: categories[5],
    region_id: "r4",
    region: regions[3],
    name: "Sinkronisasi Kartu Keluarga & Surat Pindah Online",
    agency_name: "Mal Pelayanan Publik & Disdukcapil Semarang",
    summary: "Pembaruan data anggota keluarga, cetak KK barcode, dan pengurusan surat pindah antar-kecamatan.",
    requirements_json: JSON.stringify(["Kartu Keluarga lama", "e-KTP pemohon", "Dokumen pendukung (akta/nikah/domisili)"]),
    procedures_json: JSON.stringify(["Unggah pindaian dokumen melalui formulir layanan", "Verifikasi berkas oleh operator Disdukcapil", "Unduh dokumen PDF bertanda tangan elektronik"]),
    operating_hours: "Senin sampai Jumat, 08.00 sampai 15.30 WIB",
    address_text: "Mal Pelayanan Publik, Jl. Mgr Sugiyopranoto",
    latitude: -6.9845,
    longitude: 110.4085,
    official_contact: "(024) 3549980",
    external_url: "",
    source_name: "Portal Informasi Layanan Publik Semarang (Simulasi Pilot)",
    source_url: "",
    validation_status: "verified",
    last_verified_at: nowIso,
    is_simulated: true,
  },
  {
    id: "svc-6",
    category_id: "c7",
    category: categories[6],
    region_id: "r3",
    region: regions[2],
    name: "Permohonan Bibit & Revitalisasi Taman Lingkungan",
    agency_name: "Dinas Perumahan & Kawasan Permukiman Semarang",
    summary: "Dukungan bibit pohon peneduh dan pendampingan penataan ruang terbuka hijau tingkat RT/RW.",
    requirements_json: JSON.stringify(["Surat pengantar RW/komunitas", "Foto rencana lokasi tanam", "Daftar penanggung jawab perawatan"]),
    procedures_json: JSON.stringify(["Ajukan permohonan jumlah & jenis bibit", "Survei kesiapan lahan bersama petugas", "Pengambilan bibit di kebun pembibitan kota"]),
    operating_hours: "Senin sampai Kamis, 08.30 sampai 14.30 WIB",
    address_text: "Kebun Bibit Disperkim, Banyumanik",
    latitude: -7.0672,
    longitude: 110.415,
    official_contact: "(024) 7478812",
    external_url: "",
    source_name: "Direktori Ruang Hijau Kota Semarang (Simulasi Pilot)",
    source_url: "",
    validation_status: "verified",
    last_verified_at: nowIso,
    is_simulated: true,
  },
];

const reportCommentsMap: Record<string, ReportComment[]> = {
  "rep-1": [
    {
      id: "rc-1",
      report_id: "rep-1",
      user_id: "u2",
      user: users[1],
      organization_id: "org-1",
      organization: orgs[0],
      body: "Tim relawan sudah menutup aksi bersih dan mengunggah foto perbandingan Before/After.",
      is_official: true,
      created_at: nowIso,
    },
  ],
};

function getDefaultBannerForCategory(categoryId: string): { url: string; caption: string } {
  if (categoryId === "c2") {
    return { url: "/images/report-pju.jpg", caption: "Dokumentasi kondisi infrastruktur / penerangan jalan" };
  }
  if (categoryId === "c3") {
    return { url: "/images/impact-before.jpg", caption: "Dokumentasi kondisi drainase & saluran wilayah" };
  }
  return { url: "/images/prop-community.jpg", caption: "Dokumentasi laporan kondisi lapangan warga" };
}

const DEMO_CREATED_REPORTS_KEY = "civora_demo_created_reports_v1";

function syncCustomReportsFromStorage() {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(DEMO_CREATED_REPORTS_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw) as Report[];
    if (!Array.isArray(saved)) return;
    for (let i = saved.length - 1; i >= 0; i--) {
      const r = saved[i];
      if (r && r.id && !reportsState.some((existing) => existing.id === r.id)) {
        reportsState.unshift(r);
      }
    }
  } catch {
    // ignore storage errors
  }
}

function saveCustomReportToStorage(rep: Report) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(DEMO_CREATED_REPORTS_KEY);
    const prev = raw ? (JSON.parse(raw) as Report[]) : [];
    const safeMedia = (rep.media || []).map((m) =>
      m.file_url.startsWith("data:") && m.file_url.length > 150000
        ? { ...m, file_url: getDefaultBannerForCategory(rep.category_id).url }
        : m
    );
    const toStore: Report = { ...rep, media: safeMedia };
    const next = [toStore, ...prev.filter((p) => p.id !== toStore.id)].slice(0, 17);
    window.localStorage.setItem(DEMO_CREATED_REPORTS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

function getSet(key: string): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(key);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function saveSet(key: string, set: Set<string>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify([...set]));
  } catch {
    // ignore quota errors
  }
}

function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null;
  const email = window.localStorage.getItem(SESSION_KEY);
  if (!email) return null;
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function enrichReport(r: Report): Report {
  const supported = getSet(SUPPORTED_REPORTS_KEY).has(r.id);
  const baseSupport = r.support_count;
  return {
    ...r,
    user_supported: supported,
    support_count: supported ? baseSupport + 1 : baseSupport,
  };
}

function enrichActivity(a: Activity): Activity {
  const reg = getSet(REGISTERED_ACTS_KEY).has(a.id);
  return {
    ...a,
    my_registration_status: reg ? "registered" : a.my_registration_status,
    registered_count: reg && !a.my_registration_status ? a.registered_count + 1 : a.registered_count,
  };
}

function enrichProposal(p: Proposal): Proposal {
  const voted = getSet(VOTED_PROPOSALS_KEY).has(p.id);
  return {
    ...p,
    user_voted: voted,
    support_count: voted ? p.support_count + 1 : p.support_count,
  };
}

export async function handleStaticDemoApi<T>(
  rawPath: string,
  options: RequestInit = {}
): Promise<{ data: T; meta?: { page: number; limit: number; total: number } }> {
  syncCustomReportsFromStorage();
  const method = (options.method || "GET").toUpperCase();
  const [pathname, queryStr] = rawPath.split("?");
  const params = new URLSearchParams(queryStr || "");
  const body =
    typeof options.body === "string"
      ? (JSON.parse(options.body) as Record<string, unknown>)
      : {};

  // Auth routes
  if (pathname === "/api/v1/auth/login" && method === "POST") {
    const email = String(body.email || "").trim().toLowerCase();
    const found = users.find((u) => u.email.toLowerCase() === email) || users[0];
    if (typeof window !== "undefined") {
      window.localStorage.setItem(SESSION_KEY, found.email);
    }
    return {
      data: {
        access_token: "static-demo-token",
        user: found,
        memberships: membershipsByEmail[found.email] || [],
        unread_notifications: 1,
      } as T,
    };
  }

  if (pathname === "/api/v1/auth/register" && method === "POST") {
    const email = String(body.email || "warga-baru@civora.id");
    const newUser: User = {
      id: `u-${Date.now()}`,
      email,
      full_name: String(body.full_name || "Warga Demo"),
      phone: String(body.phone || ""),
      bio: "Anggota terdaftar mode demo statis CIVORA.",
      avatar_url: "",
      system_role: "citizen",
      is_active: true,
      created_at: new Date().toISOString(),
    };
    users.push(newUser);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(SESSION_KEY, newUser.email);
    }
    return {
      data: {
        access_token: "static-demo-token",
        user: newUser,
        memberships: [],
        unread_notifications: 0,
      } as T,
    };
  }

  if (pathname === "/api/v1/auth/logout") {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(SESSION_KEY);
    }
    return { data: true as T };
  }

  if (pathname === "/api/v1/auth/me") {
    const user = getCurrentUser();
    if (!user) {
      throw new Error("Belum masuk");
    }
    return {
      data: {
        user,
        memberships: membershipsByEmail[user.email] || [],
        unread_notifications: 1,
      } as T,
    };
  }

  if (pathname === "/api/v1/analytics/overview") {
    const overview: AnalyticsOverview = {
      kpis: {
        total_reports: reportsState.length,
        verified_reports: 6,
        resolved_reports: 2,
        in_progress_reports: 2,
        resolution_rate_percent: 33.3,
        median_resolution_hours: 144,
        active_communities: 3,
        completed_activities: 2,
        volunteer_attendances: 43,
        total_volunteer_hours: 138.5,
        total_proposals: proposalsState.length,
        total_services: servicesData.length,
        action_network_linked: 3,
      },
      by_category: [
        { name: "Lingkungan & Kebersihan", count: 4 },
        { name: "Infrastruktur & Jalan", count: 2 },
        { name: "Drainase & Saluran Air", count: 2 },
      ],
      by_status: [
        { name: "resolved", count: 2 },
        { name: "verified", count: 2 },
        { name: "in_progress", count: 2 },
        { name: "forwarded_to_authority", count: 1 },
        { name: "under_review", count: 1 },
      ],
      monthly_trend: [{ month: "Des 2026", submitted: 8, resolved: 2 }],
      map_points: reportsState.map((r) => ({
        id: r.id,
        tracking_code: r.tracking_code,
        title: r.title,
        status: r.status,
        urgency: r.urgency,
        actionability: r.actionability,
        category: r.category?.name || "Lingkungan & Kebersihan",
        region: r.region?.name || "Kota Semarang",
        latitude: r.latitude,
        longitude: r.longitude,
      })),
    };
    return { data: overview as T };
  }

  if (pathname === "/api/v1/transparency/feed") {
    return {
      data: {
        status_feed: [
          {
            id: "sf-1",
            report_id: "rep-1",
            tracking_code: "CVR-2027-0001",
            report_title: reportsState[0].title,
            from_status: "in_progress",
            to_status: "resolved",
            actor_name: "Nabila Putri",
            actor_org_name: "Komunitas Hijau Tembalang",
            note: "Taman bersih kembali dan saluran tepi lancar bersama 24 relawan.",
            created_at: nowIso,
          },
          {
            id: "sf-2",
            report_id: "rep-2",
            tracking_code: "CVR-2027-0002",
            report_title: reportsState[1].title,
            from_status: "in_progress",
            to_status: "resolved",
            actor_name: "Relawan Peduli Sungai",
            actor_org_name: "Relawan Peduli Sungai Semarang",
            note: "320m saluran sekunder selesai dinormalisasi bersama warga.",
            created_at: nowIso,
          },
          {
            id: "sf-3",
            report_id: "rep-4",
            tracking_code: "CVR-2027-0004",
            report_title: reportsState[3].title,
            from_status: "verified",
            to_status: "forwarded_to_authority",
            actor_name: "Tim Moderasi CIVORA",
            actor_org_name: "Mitra Layanan Infrastruktur Semarang (Simulasi)",
            note: "Diteruskan ke mitra teknis karena membutuhkan perbaikan jaringan PJU.",
            created_at: nowIso,
          },
        ],
        impact_showcase: [
          { impact: impactReports[0], activity: activitiesState[0], linked_report: reportsState[0] },
          { impact: impactReports[1], activity: activitiesState[1], linked_report: reportsState[1] },
        ],
      } as T,
    };
  }

  if (pathname === "/api/v1/reports" && method === "GET") {
    const q = (params.get("q") || "").trim().toLowerCase();
    const status = params.get("status") || "";
    const cat = params.get("category_id") || "";
    const reg = params.get("region_id") || "";
    const mine = params.get("mine") === "true";
    const curUser = getCurrentUser();
    const limit = Number(params.get("limit") || 50);

    const list = reportsState
      .filter((r) => {
        if (mine && curUser && r.reporter_id !== curUser.id && curUser.system_role !== "admin") {
          return r.reporter_id === "u1";
        }
        if (status && r.status !== status) return false;
        if (cat && r.category_id !== cat) return false;
        if (reg && r.region_id !== reg) return false;
        if (q) {
          const hay = `${r.tracking_code} ${r.title} ${r.address_text} ${r.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .slice(0, limit)
      .map(enrichReport);

    return { data: list as T };
  }

  if (pathname === "/api/v1/reports" && method === "POST") {
    const curUser = getCurrentUser() || users[0];
    const cat = categories.find((c) => c.id === body.category_id) || categories[0];
    const reg = regions.find((r) => r.id === body.region_id) || regions[0];
    const nextNum = reportsState.length + 1;
    const newId = `rep-${nextNum}`;
    const rawMediaUrls = Array.isArray(body.media_urls)
      ? (body.media_urls as string[]).filter((u) => typeof u === "string" && u.trim().length > 0)
      : [];
    const fallbackBanner = getDefaultBannerForCategory(cat.id);
    const effectiveUrls = rawMediaUrls.length > 0 ? rawMediaUrls : [fallbackBanner.url];
    const newReport: Report = {
      id: newId,
      tracking_code: `CVR-2027-${String(nextNum).padStart(4, "0")}`,
      reporter_id: curUser.id,
      category_id: cat.id,
      category: cat,
      region_id: reg.id,
      region: reg,
      title: String(body.title || "Laporan Baru Warga"),
      description: String(body.description || ""),
      urgency: (body.urgency as Report["urgency"]) || "medium",
      status: "submitted",
      actionability: "unclassified",
      latitude: Number(body.latitude || reg.center_lat),
      longitude: Number(body.longitude || reg.center_lng),
      address_text: String(body.address_text || reg.name),
      is_anonymous: Boolean(body.is_anonymous),
      is_simulated: true,
      support_count: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      media: effectiveUrls.map((u, idx) => ({
        id: `m-${Date.now()}-${idx}`,
        report_id: newId,
        file_url: u,
        stage: "initial",
        caption: rawMediaUrls.length > 0 ? "Dokumentasi laporan warga" : fallbackBanner.caption,
        created_at: new Date().toISOString(),
      })),
    };
    reportsState.unshift(newReport);
    saveCustomReportToStorage(newReport);
    return { data: newReport as T };
  }

  if (pathname === "/api/v1/reports/duplicates/check") {
    const lat = Number(body.latitude || -7.0555);
    const lng = Number(body.longitude || 110.4401);
    const nearby = reportsState
      .map((r) => ({ ...r, distance_meters: Math.round(haversineMeters(lat, lng, r.latitude, r.longitude)) }))
      .filter((r) => r.distance_meters <= 400);
    return { data: nearby as T };
  }

  if (pathname === "/api/v1/reports/triage/suggest") {
    const text = `${String(body.title || "")} ${String(body.description || "")}`.toLowerCase();
    const isLight = text.includes("lampu") || text.includes("jalan") || text.includes("lubang") || text.includes("pju");
    const isWater = text.includes("saluran") || text.includes("drainase") || text.includes("banjir") || text.includes("air");
    const matchedCat = isLight ? categories[1] : isWater ? categories[2] : categories[0];
    return {
      data: {
        category_id: matchedCat.id,
        category_name: matchedCat.name,
        urgency: isLight ? "high" : "medium",
        actionability: isLight ? "authority_only" : isWater ? "hybrid" : "community_solvable",
        priority_score: isLight ? 82 : 68,
        matched_signals: ["kata kunci lokasi", matchedCat.slug],
        disclaimer: "Saran otomatis ini ditinjau oleh moderator sebelum dipublikasikan.",
      } as T,
    };
  }

  if (pathname.startsWith("/api/v1/reports/") && pathname.endsWith("/support") && method === "POST") {
    const id = pathname.replace("/api/v1/reports/", "").replace("/support", "");
    const set = getSet(SUPPORTED_REPORTS_KEY);
    let supported = false;
    if (set.has(id)) {
      set.delete(id);
    } else {
      set.add(id);
      supported = true;
    }
    saveSet(SUPPORTED_REPORTS_KEY, set);
    const found = reportsState.find((r) => r.id === id) || reportsState[0];
    return {
      data: {
        supported,
        support_count: enrichReport(found).support_count,
      } as T,
    };
  }

  if (pathname.startsWith("/api/v1/reports/") && pathname.endsWith("/comments") && method === "POST") {
    const id = pathname.replace("/api/v1/reports/", "").replace("/comments", "");
    const curUser = getCurrentUser() || users[0];
    const comment: ReportComment = {
      id: `rc-${Date.now()}`,
      report_id: id,
      user_id: curUser.id,
      user: curUser,
      organization_id: null,
      body: String(body.body || ""),
      is_official: curUser.email === "komunitas@civora.id" || curUser.email === "dinas@civora.id",
      created_at: new Date().toISOString(),
    };
    reportCommentsMap[id] = [...(reportCommentsMap[id] || []), comment];
    return { data: comment as T };
  }

  if (pathname.startsWith("/api/v1/reports/")) {
    const id = pathname.replace("/api/v1/reports/", "");
    const found = reportsState.find((r) => r.id === id) || reportsState[0];
    const logs: ReportStatusLog[] = [
      {
        id: `log-${found.id}-1`,
        report_id: found.id,
        from_status: "",
        to_status: "submitted",
        actor_user_id: found.reporter_id,
        actor_user: users[0],
        note: "Laporan diterima oleh sistem CIVORA.",
        evidence_url: "",
        created_at: found.created_at,
      },
      {
        id: `log-${found.id}-2`,
        report_id: found.id,
        from_status: "submitted",
        to_status: found.status,
        actor_user_id: "u4",
        actor_user: users[3],
        note:
          found.status === "resolved"
            ? "Kegiatan lapangan tuntas dengan dokumentasi Before/After."
            : "Diverifikasi dan dipilah sesuai kewenangan.",
        evidence_url: "",
        created_at: found.updated_at,
      },
    ];
    return {
      data: {
        report: enrichReport(found),
        reporter_name: found.is_anonymous ? "Warga Anonim" : users[0].full_name,
        media: found.media || demoMediaMap[found.id] || [],
        status_logs: logs,
        comments: reportCommentsMap[found.id] || [],
        linked_activities: activitiesState.filter((a) => a.linked_report_id === found.id).map(enrichActivity),
        user_supported: getSet(SUPPORTED_REPORTS_KEY).has(found.id),
      } as T,
    };
  }

  if (pathname === "/api/v1/action-network") {
    const items: ActionNetworkItem[] = reportsState
      .filter((r) => (r.actionability === "community_solvable" || r.actionability === "hybrid") && r.status !== "resolved")
      .map((r) => ({
        report: enrichReport(r),
        media: r.media || [],
        linked_activities: activitiesState.filter((a) => a.linked_report_id === r.id).map(enrichActivity),
        suggested_communities: [orgs[0], orgs[1]],
      }));
    return { data: items as T };
  }

  if (pathname === "/api/v1/activities") {
    return { data: activitiesState.map(enrichActivity) as T };
  }

  if (pathname.startsWith("/api/v1/activities/") && pathname.endsWith("/register")) {
    const id = pathname.replace("/api/v1/activities/", "").replace("/register", "");
    const set = getSet(REGISTERED_ACTS_KEY);
    if (method === "DELETE") set.delete(id);
    else set.add(id);
    saveSet(REGISTERED_ACTS_KEY, set);
    return { data: true as T };
  }

  if (pathname === "/api/v1/proposals" && method === "GET") {
    const q = (params.get("q") || "").trim().toLowerCase();
    const cat = params.get("category_id") || "";
    return {
      data: proposalsState
        .filter((p) => (!cat || p.category_id === cat) && (!q || `${p.title} ${p.proposed_solution}`.toLowerCase().includes(q)))
        .map(enrichProposal) as T,
    };
  }

  if (pathname.startsWith("/api/v1/proposals/") && pathname.endsWith("/vote") && method === "POST") {
    const id = pathname.replace("/api/v1/proposals/", "").replace("/vote", "");
    const set = getSet(VOTED_PROPOSALS_KEY);
    let voted = false;
    if (set.has(id)) set.delete(id);
    else {
      set.add(id);
      voted = true;
    }
    saveSet(VOTED_PROPOSALS_KEY, set);
    const p = proposalsState.find((item) => item.id === id) || proposalsState[0];
    return { data: { voted, support_count: enrichProposal(p).support_count } as T };
  }

  if (pathname.startsWith("/api/v1/proposals/") && method === "GET") {
    const id = pathname.replace("/api/v1/proposals/", "");
    const found = proposalsState.find((p) => p.id === id) || proposalsState[0];
    return {
      data: {
        proposal: enrichProposal(found),
        comments: proposalCommentsMap[found.id] || [],
        user_voted: getSet(VOTED_PROPOSALS_KEY).has(found.id),
      } as T,
    };
  }

  if (pathname === "/api/v1/services") {
    const q = (params.get("q") || "").trim().toLowerCase();
    const cat = params.get("category_id") || "";
    return {
      data: servicesData.filter(
        (s) => (!cat || s.category_id === cat) && (!q || `${s.name} ${s.summary} ${s.agency_name}`.toLowerCase().includes(q))
      ) as T,
    };
  }

  if (pathname === "/api/v1/organizations") {
    const status = params.get("verification_status");
    return {
      data: orgs.filter((o) => !status || o.verification_status === status) as T,
    };
  }

  if (pathname === "/api/v1/categories") {
    const scope = params.get("scope");
    return {
      data: categories.filter((c) => !scope || c.scope === scope) as T,
    };
  }

  if (pathname === "/api/v1/regions") {
    return { data: regions as T };
  }

  if (pathname === "/api/v1/users/me/summary") {
    const curUser = getCurrentUser() || users[0];
    return {
      data: {
        user: curUser,
        reports_count: reportsState.filter((r) => r.reporter_id === curUser.id).length || 3,
        resolved_reports_count: 2,
        proposals_count: 1,
        attended_count: 2,
        activities_joined: [],
      } as T,
    };
  }

  if (pathname === "/api/v1/notifications") {
    const items: NotificationItem[] = [
      {
        id: "notif-1",
        type: "report",
        title: "Laporan CVR-2027-0001 Tuntas",
        body: "Dokumentasi Before/After Taman RW 04 Tembalang telah dipublikasikan.",
        reference_type: "report",
        reference_id: "rep-1",
        read_at: null,
        created_at: nowIso,
      },
    ];
    return { data: items as T };
  }

  if (pathname === "/api/v1/uploads" && method === "POST") {
    return { data: { url: "/images/impact-before.jpg" } as T };
  }

  return { data: [] as T };
}

export function exportDemoCsv() {
  if (typeof window === "undefined") return;
  const header = "tracking_code,title,status,actionability,urgency,region,support_count\n";
  const rows = reportsState
    .map(
      (r) =>
        `"${r.tracking_code}","${r.title.replace(/"/g, '""')}","${r.status}","${r.actionability}","${r.urgency}","${r.region?.name || ""}",${r.support_count}`
    )
    .join("\n");
  const blob = new Blob(["\uFEFF" + header + rows], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "civora-semarang-pilot-export.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
