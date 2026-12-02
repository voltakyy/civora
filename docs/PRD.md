# CIVORA — Product Requirement Document (PRD)

**Versi:** 1.0 (MVP Techcomfest 2027)  
**Tema:** Smart Governance & Public Service  
**Visi:** Connected Civic Ecosystem — *From Reporting Problems to Creating Collective Solutions*

---

## 1. Ringkasan Produk
CIVORA menghubungkan warga, pemerintah/instansi mitra, komunitas, institusi pendidikan, dan relawan dalam satu platform terpadu. Tidak berhenti pada pelaporan satu arah, CIVORA menghadirkan **CIVORA Action Network** yang menautkan laporan terverifikasi ke aksi kolaboratif komunitas beserta dokumentasi dampak (*Before / After*) dan jejak audit permanen.

## 2. Matriks Role & RBAC

| Role / Membership | Hak Akses Utama |
| :--- | :--- |
| **Public (Guest)** | Melihat landing, isu publik, peta sebaran, komunitas, layanan publik, transparansi, dan analitik agregat. |
| **Citizen / Volunteer (`citizen`)** | Membuat laporan, mendukung/komentar laporan & usulan (`CIVORA Voice`), mendaftar relawan kegiatan, mengajukan pendaftaran organisasi. |
| **Community / Educational Org (`community` / `educational`, status `verified`)** | Membuat kegiatan sosial (mandiri atau tertaut ke laporan Action Network), mengelola relawan & kehadiran, mempublikasikan laporan dampak (*Before/After*) dan menutup laporan tertaut. |
| **Authority Partner (`authority`, status `verified`)** | Menerima eskalasi laporan wilayah, memverifikasi & memperbarui progres (`in_progress` / `resolved`), memberi tanggapan resmi pada usulan warga, mengelola entri direktori layanan. |
| **Administrator (`admin`)** | Memverifikasi atau menolak pendaftaran organisasi, memoderasi laporan & status, mengelola pengguna/kategori/wilayah, memantau audit log sistem. |

## 3. Enam Modul Inti + Inovasi Utama
1. **CIVORA Report:** Pelaporan publik + foto + pin peta Leaflet + deteksi potensi duplikat (radius ≤ 400m & kategori sama) + 7 status ketat + `report_status_logs` append-only.
2. **CIVORA Voice:** Usulan pembangunan partisipatif + dukungan 1-akun-1-suara + diskusi + tanggapan resmi mitra (dengan disclaimer non-otomatis anggaran).
3. **CIVORA Service:** Direktori layanan publik terkurasi dengan metadata wajib (`source_name`, `source_url`, `last_verified_at`, `validation_status`).
4. **CIVORA Community:** Direktori komunitas & kampus, manajemen kegiatan sosial, pendaftaran relawan dengan kunci kuota transaksional, serta laporan dampak.
5. **CIVORA Transparency:** Timeline akuntabilitas per laporan, dokumentasi Before/After, dan umpan riwayat status publik.
6. **CIVORA Insight:** Dashboard analitik real-time (Verified Reports, Resolution Rate, Median Resolution Time, distribusi kategori, tren bulanan, peta sebaran).
7. **Signature Innovation — CIVORA Action Network:** Menghubungkan laporan berstatus `verified` (`community_solvable` / `hybrid`) langsung ke pembuatan kegiatan komunitas, kehadiran relawan, hingga penutupan status laporan secara akuntabel.

## 4. Definisi Metrik Resmi
- **Verified Reports:** Jumlah laporan yang mencapai status minimal `verified` (tidak termasuk `submitted`, `under_review`, atau `rejected`).
- **Report Resolution Rate:** `(Jumlah laporan resolved / Jumlah laporan verified) × 100%`.
- **Median Resolution Time:** Median selisih waktu antara `verified_at` dan `resolved_at` dalam jam.
- **Volunteer Participation:** Jumlah pendaftaran relawan berstatus `attended` (hadir terkonfirmasi), bukan sekadar jumlah pendaftar awal.
- **Action Network Conversion:** Jumlah laporan `community_solvable`/`hybrid` yang telah ditautkan ke kegiatan komunitas.

## 5. Arsitektur Database & Deployment
- **Local Development:** Pure-Go SQLite (`./data/civora.db` dengan WAL & Foreign Keys aktif) — nol ketergantungan eksternal saat pengembangan.
- **Production VPS:** PostgreSQL 16 lokal via Docker Compose (`postgres:16-alpine` + persistent volume) atau PostgreSQL native di VPS, menggunakan kode Go & GORM yang sama persis (`DATABASE_URL=postgres://...`).
