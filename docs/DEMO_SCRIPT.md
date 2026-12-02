# Skenario Demo 5 Menit — CIVORA (Techcomfest 2027)

## Persiapan
Jalankan `./scripts/start-local.sh` lalu buka `http://localhost:3000`.

---

## 0:00 – 0:45 | Pembukaan & Live Civic Pulse (`/`)
1. Tunjukkan halaman utama dengan desain **Ocean Trust**, badge transparansi **Data Simulasi Pilot**, dan **Live Ecosystem Pulse** yang dihitung real-time dari database.
2. Jelaskan pembeda utama CIVORA: bukan sekadar portal aduan satu arah, melainkan **CIVORA Action Network**.

## 0:45 – 1:45 | Pelaporan Cerdas & Deteksi Duplikat (`/login` → `/dashboard/reports/new`)
1. Masuk 1-klik sebagai **Warga (`warga@civora.id`)**.
2. Buat laporan baru, isi judul & deskripsi (mis. *"Penumpukan sampah & selokan tersumbat di Taman Bulusan"*), klik **"Bantu Klasifikasi Otomatis"** untuk melihat saran kategori, urgensi, dan skor prioritas.
3. Klik titik di peta Leaflet → tunjukkan peringatan otomatis jika ada laporan serupa dalam radius 400m. Kirim laporan.

## 1:45 – 2:30 | Verifikasi & Pemilahan Jalur (`/dashboard/reports`)
1. Masuk 1-klik sebagai **Administrator (`admin@civora.id`)**.
2. Buka **Kelola & Verifikasi Laporan**, klik **Update Status**, perhatikan **Rekomendasi Triage Sistem**, pilih status `Terverifikasi`, klasifikasi `community_solvable`, lalu simpan catatan audit.
3. Tunjukkan di halaman detail `/issues/[id]` bahwa jejak audit langsung tercatat permanen.

## 2:30 – 3:45 | CIVORA Action Network & Relawan (`/dashboard/action-network` → `/community`)
1. Masuk sebagai **Pengurus Komunitas (`komunitas@civora.id`)**.
2. Di **Action Network & Kegiatan**, klik **Inisiasi Aksi Komunitas** pada laporan yang baru diverifikasi → publikasikan kegiatan gotong royong.
3. Pindah ke `/community`, daftar sebagai relawan dengan kuota real-time.

## 3:45 – 5:00 | Penutupan Siklus Before/After & CIVORA Insight (`/transparency`)
1. Dari akun komunitas, klik **Selesaikan & Lapor Dampak**, isi ringkasan & jam relawan, lalu centang **Otomatis tandai laporan tertaut sebagai Selesai**.
2. Buka `/transparency`:
   - Geser **Before/After Interactive Slider** untuk melihat perbandingan visual kondisi awal dan akhir.
   - Tunjukkan grafik Recharts, peta sebaran, dan tombol **Unduh Data CSV** untuk analisis data wilayah.
