package seed

import (
	"fmt"
	"os"
	"path/filepath"
	"time"

	"civora/api/internal/domain"
	"civora/api/internal/platform/auth"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

func ensureDemoSVGs(uploadDir string) {
	if uploadDir == "" {
		return
	}
	_ = os.MkdirAll(uploadDir, 0o755)

	assets := map[string]string{
		"demo-park-before.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480">
  <defs><linearGradient id="skyB" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#CBD5E1"/><stop offset="100%" stop-color="#E2E8F0"/></linearGradient></defs>
  <rect width="800" height="480" fill="url(#skyB)"/>
  <rect y="300" width="800" height="180" fill="#94A3B8"/>
  <rect x="60" y="250" width="680" height="90" rx="14" fill="#64748B" opacity="0.5"/>
  <path d="M120 340 Q210 290 310 345 T520 340 T700 355 L700 420 L120 420 Z" fill="#78716C"/>
  <circle cx="240" cy="355" r="22" fill="#D85C5C" opacity="0.85"/>
  <circle cx="290" cy="370" r="18" fill="#E8A23A" opacity="0.85"/>
  <circle cx="480" cy="360" r="24" fill="#57534E" opacity="0.9"/>
  <rect x="340" y="325" width="75" height="42" rx="6" fill="#475569"/>
  <rect x="580" y="130" width="16" height="190" fill="#475569"/>
  <circle cx="588" cy="126" r="22" fill="#94A3B8" stroke="#475569" stroke-width="4"/>
  <text x="40" y="56" font-family="sans-serif" font-size="22" font-weight="700" fill="#172D38">DOKUMENTASI SEBELUM AKSI (SIMULASI PILOT)</text>
  <text x="40" y="84" font-family="sans-serif" font-size="15" fill="#475569">Taman Lingkungan RW 04 Tembalang — Timbulan sampah &amp; drainase tersumbat</text>
</svg>`,
		"demo-park-after.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480">
  <defs><linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#DDF2EE"/><stop offset="100%" stop-color="#F4F6F2"/></linearGradient></defs>
  <rect width="800" height="480" fill="url(#skyA)"/>
  <rect y="300" width="800" height="180" fill="#70B7A5" opacity="0.45"/>
  <rect y="330" width="800" height="150" fill="#27845B" opacity="0.25"/>
  <rect x="110" y="295" width="580" height="24" rx="12" fill="#167D83"/>
  <circle cx="180" cy="230" r="46" fill="#27845B" opacity="0.85"/>
  <rect x="174" y="265" width="12" height="55" fill="#153B50"/>
  <circle cx="620" cy="225" r="52" fill="#167D83" opacity="0.85"/>
  <rect x="614" y="265" width="12" height="55" fill="#153B50"/>
  <rect x="330" y="295" width="140" height="16" rx="4" fill="#153B50"/>
  <rect x="520" y="130" width="14" height="190" fill="#153B50"/>
  <circle cx="527" cy="126" r="24" fill="#E8A23A"/>
  <text x="40" y="56" font-family="sans-serif" font-size="22" font-weight="700" fill="#153B50">DOKUMENTASI SESUDAH AKSI (TERVERIFIKASI)</text>
  <text x="40" y="84" font-family="sans-serif" font-size="15" fill="#167D83">Bersih oleh 24 Relawan Komunitas Hijau Tembalang — 72 Jam Kontribusi</text>
</svg>`,
		"demo-river-before.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480">
  <rect width="800" height="480" fill="#E2E8F0"/>
  <path d="M0 260 Q220 230 420 270 T800 250 L800 480 L0 480 Z" fill="#64748B"/>
  <path d="M90 310 Q250 280 390 325 T690 310 L690 410 L90 410 Z" fill="#92400E" opacity="0.65"/>
  <circle cx="260" cy="340" r="26" fill="#D85C5C" opacity="0.75"/>
  <circle cx="440" cy="355" r="30" fill="#475569" opacity="0.8"/>
  <text x="40" y="56" font-family="sans-serif" font-size="22" font-weight="700" fill="#172D38">SEBELUM: SEDIMENTASI &amp; SAMPAH SALURAN</text>
  <text x="40" y="84" font-family="sans-serif" font-size="15" fill="#475569">Saluran Sekunder Banyumanik — Penyumbatan aliran saat hujan deras</text>
</svg>`,
		"demo-river-after.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480">
  <rect width="800" height="480" fill="#EBF4F8"/>
  <path d="M0 260 Q220 235 420 260 T800 245 L800 480 L0 480 Z" fill="#247BA0" opacity="0.78"/>
  <path d="M0 325 Q240 305 460 330 T800 318" stroke="#FFFFFF" stroke-width="5" fill="none" opacity="0.65"/>
  <rect x="0" y="210" width="800" height="36" fill="#70B7A5" opacity="0.6"/>
  <text x="40" y="56" font-family="sans-serif" font-size="22" font-weight="700" fill="#153B50">SESUDAH: ALIRAN LANCAR &amp; BERSIH</text>
  <text x="40" y="84" font-family="sans-serif" font-size="15" fill="#167D83">Pembersihan 320m saluran bersama Relawan Peduli Sungai &amp; Mahasiswa</text>
</svg>`,
		"demo-streetlamp.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480">
  <rect width="800" height="480" fill="#153B50"/>
  <rect y="340" width="800" height="140" fill="#172D38"/>
  <rect x="385" y="110" width="16" height="240" fill="#586970"/>
  <path d="M393 120 L460 120" stroke="#586970" stroke-width="10"/>
  <circle cx="465" cy="130" r="20" fill="#E8A23A" opacity="0.25"/>
  <circle cx="465" cy="130" r="10" fill="#D85C5C"/>
  <text x="40" y="56" font-family="sans-serif" font-size="22" font-weight="700" fill="#F4F6F2">LAPORAN PENERANGAN JALAN UMUM</text>
  <text x="40" y="84" font-family="sans-serif" font-size="15" fill="#70B7A5">Jl. Prof. Soedarto, Tembalang — 3 titik PJU padam pada malam hari</text>
</svg>`,
	}

	for name, svg := range assets {
		p := filepath.Join(uploadDir, name)
		if _, err := os.Stat(p); os.IsNotExist(err) {
			_ = os.WriteFile(p, []byte(svg), 0o644)
		}
	}
}

func SeedIfEmpty(db *gorm.DB, uploadDir string) error {
	ensureDemoSVGs(uploadDir)

	var userCount int64
	db.Model(&domain.User{}).Count(&userCount)
	if userCount > 0 {
		return nil
	}

	pwHash, err := auth.HashPassword("civora2027")
	if err != nil {
		return err
	}

	now := time.Now().UTC()
	daysAgo := func(d int) time.Time { return now.Add(-time.Duration(d) * 24 * time.Hour) }
	hoursAgo := func(h int) time.Time { return now.Add(-time.Duration(h) * time.Hour) }

	// 1. Users
	uCitizen := domain.User{
		ID: uuid.NewString(), Email: "warga@civora.id", PasswordHash: pwHash,
		FullName: "Raka Pratama", Phone: "081234567801",
		Bio: "Warga Tembalang yang aktif melaporkan isu lingkungan dan mengikuti aksi sosial akhir pekan.",
		SystemRole: "citizen", IsActive: true, CreatedAt: daysAgo(45), UpdatedAt: daysAgo(2),
	}
	uCitizen2 := domain.User{
		ID: uuid.NewString(), Email: "sinta@civora.id", PasswordHash: pwHash,
		FullName: "Sinta Maharani", Phone: "081234567802",
		Bio: "Relawan edukasi dan penggerak literasi kampung.",
		SystemRole: "citizen", IsActive: true, CreatedAt: daysAgo(40), UpdatedAt: daysAgo(3),
	}
	uCommunity := domain.User{
		ID: uuid.NewString(), Email: "komunitas@civora.id", PasswordHash: pwHash,
		FullName: "Nabila Putri", Phone: "081234567803",
		Bio: "Koordinator Komunitas Hijau Tembalang.",
		SystemRole: "citizen", IsActive: true, CreatedAt: daysAgo(60), UpdatedAt: daysAgo(1),
	}
	uAuthority := domain.User{
		ID: uuid.NewString(), Email: "dinas@civora.id", PasswordHash: pwHash,
		FullName: "Hendra Wijaya", Phone: "081234567804",
		Bio: "Koordinator Uji Coba Mitra Layanan Infrastruktur & Lingkungan (Simulasi Pilot).",
		SystemRole: "citizen", IsActive: true, CreatedAt: daysAgo(60), UpdatedAt: daysAgo(1),
	}
	uAdmin := domain.User{
		ID: uuid.NewString(), Email: "admin@civora.id", PasswordHash: pwHash,
		FullName: "Tim Moderasi CIVORA", Phone: "081234567800",
		Bio: "Administrator platform dan peninjau verifikasi organisasi.",
		SystemRole: "admin", IsActive: true, CreatedAt: daysAgo(90), UpdatedAt: now,
	}

	users := []domain.User{uCitizen, uCitizen2, uCommunity, uAuthority, uAdmin}
	if err := db.Create(&users).Error; err != nil {
		return err
	}

	// 2. Regions (Kota Semarang Pilot)
	rCity := domain.Region{ID: uuid.NewString(), Name: "Kota Semarang (Wilayah Pilot)", Level: "city", CenterLat: -7.0051, CenterLng: 110.4381}
	rTembalang := domain.Region{ID: uuid.NewString(), Name: "Kecamatan Tembalang", Level: "district", ParentID: &rCity.ID, CenterLat: -7.0555, CenterLng: 110.4401}
	rBanyumanik := domain.Region{ID: uuid.NewString(), Name: "Kecamatan Banyumanik", Level: "district", ParentID: &rCity.ID, CenterLat: -7.0672, CenterLng: 110.4150}
	rSemteng := domain.Region{ID: uuid.NewString(), Name: "Kecamatan Semarang Tengah", Level: "district", ParentID: &rCity.ID, CenterLat: -6.9826, CenterLng: 110.4128}
	rPedurungan := domain.Region{ID: uuid.NewString(), Name: "Kecamatan Pedurungan", Level: "district", ParentID: &rCity.ID, CenterLat: -7.0068, CenterLng: 110.4718}
	regions := []domain.Region{rCity, rTembalang, rBanyumanik, rSemteng, rPedurungan}
	if err := db.Create(&regions).Error; err != nil {
		return err
	}

	// 3. Categories
	catInfra := domain.Category{ID: uuid.NewString(), Name: "Infrastruktur & Jalan", Slug: "infrastruktur", Scope: "report", Icon: "construction", ColorHint: "#153B50", IsActive: true}
	catEnv := domain.Category{ID: uuid.NewString(), Name: "Lingkungan & Penghijauan", Slug: "lingkungan", Scope: "report", Icon: "trees", ColorHint: "#27845B", IsActive: true}
	catClean := domain.Category{ID: uuid.NewString(), Name: "Kebersihan & Drainase", Slug: "kebersihan", Scope: "report", Icon: "sparkles", ColorHint: "#167D83", IsActive: true}
	catFac := domain.Category{ID: uuid.NewString(), Name: "Fasilitas Umum & Penerangan", Slug: "fasilitas-umum", Scope: "report", Icon: "lamp", ColorHint: "#E8A23A", IsActive: true}
	catTrans := domain.Category{ID: uuid.NewString(), Name: "Transportasi & Trotoar", Slug: "transportasi", Scope: "report", Icon: "bus", ColorHint: "#247BA0", IsActive: true}
	catSafe := domain.Category{ID: uuid.NewString(), Name: "Keamanan Lingkungan", Slug: "keamanan", Scope: "report", Icon: "shield", ColorHint: "#D85C5C", IsActive: true}

	catPropInfra := domain.Category{ID: uuid.NewString(), Name: "Penerangan & Keamanan Jalan", Slug: "prop-penerangan", Scope: "proposal", Icon: "lightbulb", IsActive: true}
	catPropGreen := domain.Category{ID: uuid.NewString(), Name: "Ruang Terbuka Hijau", Slug: "prop-rth", Scope: "proposal", Icon: "leaf", IsActive: true}
	catPropEdu := domain.Category{ID: uuid.NewString(), Name: "Literasi & Pemberdayaan", Slug: "prop-edukasi", Scope: "proposal", Icon: "book", IsActive: true}

	catActClean := domain.Category{ID: uuid.NewString(), Name: "Kerja Bakti & Kebersihan", Slug: "act-kerja-bakti", Scope: "activity", Icon: "users", IsActive: true}
	catActGreen := domain.Category{ID: uuid.NewString(), Name: "Penghijauan & Konservasi", Slug: "act-penghijauan", Scope: "activity", Icon: "sprout", IsActive: true}
	catActEdu := domain.Category{ID: uuid.NewString(), Name: "Edukasi & Pengabdian Warga", Slug: "act-edukasi", Scope: "activity", Icon: "graduation-cap", IsActive: true}

	catSvcAdmin := domain.Category{ID: uuid.NewString(), Name: "Administrasi Kependudukan", Slug: "svc-adminduk", Scope: "service", Icon: "id-card", IsActive: true}
	catSvcHealth := domain.Category{ID: uuid.NewString(), Name: "Kesehatan & Sosial", Slug: "svc-kesehatan", Scope: "service", Icon: "heart-pulse", IsActive: true}
	catSvcPermit := domain.Category{ID: uuid.NewString(), Name: "Perizinan & Infrastruktur", Slug: "svc-perizinan", Scope: "service", Icon: "file-check", IsActive: true}

	cats := []domain.Category{
		catInfra, catEnv, catClean, catFac, catTrans, catSafe,
		catPropInfra, catPropGreen, catPropEdu,
		catActClean, catActGreen, catActEdu,
		catSvcAdmin, catSvcHealth, catSvcPermit,
	}
	if err := db.Create(&cats).Error; err != nil {
		return err
	}

	// 4. Organizations
	verTime := daysAgo(35)
	orgComm1 := domain.Organization{
		ID: uuid.NewString(), Name: "Komunitas Hijau Tembalang", Slug: "komunitas-hijau-tembalang",
		Type: "community", RegionID: &rTembalang.ID, VerificationStatus: "verified",
		Description: "Komunitas relawan warga fokus pada kebersihan taman lingkungan, bank sampah, dan penanaman pohon peneduh di wilayah Tembalang.",
		VerificationNote: "Terverifikasi melalui dokumen akta komunitas dan rekam jejak aksi sosial wilayah.", VerifiedBy: &uAdmin.ID, VerifiedAt: &verTime,
		ContactEmail: "halo@hijautembalang.org", IsSimulated: true, CreatedAt: daysAgo(40),
	}
	orgComm2 := domain.Organization{
		ID: uuid.NewString(), Name: "Relawan Peduli Sungai Kaligarang", Slug: "relawan-kaligarang",
		Type: "community", RegionID: &rBanyumanik.ID, VerificationStatus: "verified",
		Description: "Gerakan lintas warga untuk pembersihan drainase, edukasi bebas sampah plastik, dan pemantauan kebersihan aliran sungai.",
		VerificationNote: "Terverifikasi mitra komunitas percontohan.", VerifiedBy: &uAdmin.ID, VerifiedAt: &verTime,
		ContactEmail: "aksi@kaligarangpeduli.org", IsSimulated: true, CreatedAt: daysAgo(40),
	}
	orgEdu := domain.Organization{
		ID: uuid.NewString(), Name: "UKM Pengabdian Masyarakat Kampus Semarang", Slug: "ukm-pengabdian-semarang",
		Type: "educational", RegionID: &rTembalang.ID, VerificationStatus: "verified",
		Description: "Unit kegiatan mahasiswa lintas jurusan yang menghubungkan riset terapan dan KKN tematik dengan kebutuhan warga sekitar.",
		VerificationNote: "Terverifikasi dengan surat pengantar lembaga kemahasiswaan.", VerifiedBy: &uAdmin.ID, VerifiedAt: &verTime,
		ContactEmail: "abdimas@kampus-simulasi.ac.id", IsSimulated: true, CreatedAt: daysAgo(38),
	}
	orgAuth := domain.Organization{
		ID: uuid.NewString(), Name: "Mitra Simulasi Layanan Infrastruktur Semarang", Slug: "mitra-simulasi-infrastruktur",
		Type: "authority", RegionID: &rCity.ID, VerificationStatus: "verified",
		Description: "Akun instansi mitra simulasi untuk mendemonstrasikan alur penerusan laporan resmi (bukan koneksi API pemerintah live).",
		VerificationNote: "Entitas simulasi pilot Techcomfest 2027.", VerifiedBy: &uAdmin.ID, VerifiedAt: &verTime,
		ContactEmail: "simulasi.dinas@civora.id", IsSimulated: true, CreatedAt: daysAgo(55),
	}
	orgPending := domain.Organization{
		ID: uuid.NewString(), Name: "Forum Pemuda Pedurungan Bergerak", Slug: "forum-pemuda-pedurungan",
		Type: "community", RegionID: &rPedurungan.ID, VerificationStatus: "pending",
		Description: "Komunitas pemuda karang taruna yang mengajukan verifikasi untuk menyelenggarakan kegiatan literasi dan kebersihan kampung.",
		ContactEmail: "pemuda@pedurungan.org", IsSimulated: true, CreatedAt: daysAgo(2),
	}
	orgs := []domain.Organization{orgComm1, orgComm2, orgEdu, orgAuth, orgPending}
	if err := db.Create(&orgs).Error; err != nil {
		return err
	}

	members := []domain.OrganizationMember{
		{ID: uuid.NewString(), OrganizationID: orgComm1.ID, UserID: uCommunity.ID, MemberRole: "owner", JoinedAt: daysAgo(40)},
		{ID: uuid.NewString(), OrganizationID: orgEdu.ID, UserID: uCommunity.ID, MemberRole: "coordinator", JoinedAt: daysAgo(35)},
		{ID: uuid.NewString(), OrganizationID: orgAuth.ID, UserID: uAuthority.ID, MemberRole: "owner", JoinedAt: daysAgo(55)},
		{ID: uuid.NewString(), OrganizationID: orgPending.ID, UserID: uCitizen2.ID, MemberRole: "owner", JoinedAt: daysAgo(2)},
	}
	if err := db.Create(&members).Error; err != nil {
		return err
	}

	// 5. Reports (8 realistic reports spanning all states)
	v28 := daysAgo(28)
	res22 := daysAgo(22)
	v18 := daysAgo(18)
	res12 := daysAgo(12)
	v6 := daysAgo(6)
	v4 := daysAgo(4)
	v2 := daysAgo(2)

	r1 := domain.Report{
		ID: uuid.NewString(), TrackingCode: "CVR-2027-0001", ReporterID: uCitizen.ID,
		CategoryID: catClean.ID, RegionID: rTembalang.ID,
		Title: "Penumpukan Sampah & Rumput Liar di Taman RW 04 Tembalang",
		Description: "Taman bermain warga di RW 04 dipenuhi sampah plastik pasca hujan dan semak tinggi yang menutup jalur pejalan kaki serta menyumbat selokan di tepi taman.",
		Urgency: "high", Status: "resolved", Actionability: "community_solvable",
		Latitude: -7.0538, Longitude: 110.4392, AddressText: "Taman Warga RW 04, Kel. Bulusan, Kec. Tembalang",
		SupportCount: 28, IsSimulated: true, VerifiedAt: &v28, ResolvedAt: &res22, CreatedAt: daysAgo(29), UpdatedAt: res22,
	}
	r2 := domain.Report{
		ID: uuid.NewString(), TrackingCode: "CVR-2027-0002", ReporterID: uCitizen2.ID,
		CategoryID: catClean.ID, RegionID: rBanyumanik.ID,
		Title: "Saluran Drainase Sekunder Banyumanik Tersumbat Sedimen",
		Description: "Endapan tanah dan sampah rumah tangga menyumbat saluran air sepanjang 300 meter di Jl. Karangrejo sehingga air meluap ke jalan saat hujan sore.",
		Urgency: "high", Status: "resolved", Actionability: "hybrid", AssignedOrgID: &orgAuth.ID,
		Latitude: -7.0684, Longitude: 110.4135, AddressText: "Jl. Karangrejo Raya, Kec. Banyumanik",
		SupportCount: 34, IsSimulated: true, VerifiedAt: &v18, ResolvedAt: &res12, CreatedAt: daysAgo(19), UpdatedAt: res12,
	}
	r3 := domain.Report{
		ID: uuid.NewString(), TrackingCode: "CVR-2027-0003", ReporterID: uCitizen.ID,
		CategoryID: catEnv.ID, RegionID: rTembalang.ID,
		Title: "Lahan Kosong Tepi Jalan Mulawarman Jadi Titik Buang Sampah Liar",
		Description: "Sudah dua minggu muncul tumpukan karung sampah bangunan dan plastik di bahu jalan Mulawarman Selatan. Perlu pembersihan bersama dan papan edukasi larangan membuang sampah.",
		Urgency: "high", Status: "verified", Actionability: "community_solvable",
		Latitude: -7.0612, Longitude: 110.4438, AddressText: "Jl. Mulawarman Selatan, Kec. Tembalang",
		SupportCount: 19, IsSimulated: true, VerifiedAt: &v4, CreatedAt: daysAgo(5), UpdatedAt: v4,
	}
	r4 := domain.Report{
		ID: uuid.NewString(), TrackingCode: "CVR-2027-0004", ReporterID: uCitizen2.ID,
		CategoryID: catFac.ID, RegionID: rTembalang.ID,
		Title: "3 Titik Lampu Penerangan Jalan Umum (PJU) Padam di Prof. Soedarto",
		Description: "Jalur mahasiswa dan pekerja pulang malam di ruas Prof. Soedarto gelap total sepanjang 180 meter sejak 4 hari lalu sehingga rawan kecelakaan.",
		Urgency: "critical", Status: "forwarded_to_authority", Actionability: "authority_only", AssignedOrgID: &orgAuth.ID,
		Latitude: -7.0504, Longitude: 110.4368, AddressText: "Jl. Prof. Soedarto SH, Tembalang",
		SupportCount: 47, IsSimulated: true, VerifiedAt: &v6, CreatedAt: daysAgo(7), UpdatedAt: daysAgo(5),
	}
	r5 := domain.Report{
		ID: uuid.NewString(), TrackingCode: "CVR-2027-0005", ReporterID: uCitizen.ID,
		CategoryID: catEnv.ID, RegionID: rPedurungan.ID,
		Title: "Area Bermain Balai RW Pedurungan Gersang Tanpa Peneduh & Tempat Sampah Terpilah",
		Description: "Area berkumpul anak dan lansia di Balai RW 09 sangat terik siang hari dan belum memiliki tempat sampah terpilah yang memadai.",
		Urgency: "medium", Status: "in_progress", Actionability: "hybrid", AssignedOrgID: &orgAuth.ID,
		Latitude: -7.0079, Longitude: 110.4705, AddressText: "Balai RW 09, Tlogosari Kulon, Pedurungan",
		SupportCount: 22, IsSimulated: true, VerifiedAt: &v6, CreatedAt: daysAgo(8), UpdatedAt: daysAgo(2),
	}
	r6 := domain.Report{
		ID: uuid.NewString(), TrackingCode: "CVR-2027-0006", ReporterID: uCitizen2.ID,
		CategoryID: catInfra.ID, RegionID: rSemteng.ID,
		Title: "Lubang Aspal Sedalam 12cm di Persimpangan Jl. Pemuda",
		Description: "Permukaan aspal terkelupas tepat di jalur belok kiri menuju Pandanaran, membahayakan pengendara motor saat tergenang air.",
		Urgency: "high", Status: "verified", Actionability: "authority_only",
		Latitude: -6.9802, Longitude: 110.4152, AddressText: "Simpang Jl. Pemuda - Pandanaran, Semarang Tengah",
		SupportCount: 31, IsSimulated: true, VerifiedAt: &v2, CreatedAt: daysAgo(3), UpdatedAt: v2,
	}
	r7 := domain.Report{
		ID: uuid.NewString(), TrackingCode: "CVR-2027-0007", ReporterID: uCitizen.ID,
		CategoryID: catTrans.ID, RegionID: rSemteng.ID,
		Title: "Halte Trans Semarang Simpang Lima Memerlukan Papan Rute & Kursi Tunggu Baru",
		Description: "Papan informasi koridor pudar dan dua dudukan besi di halte mulai longgar sehingga kurang ramah bagi lansia.",
		Urgency: "medium", Status: "under_review", Actionability: "unclassified",
		Latitude: -6.9904, Longitude: 110.4229, AddressText: "Kawasan Simpang Lima, Semarang Tengah",
		SupportCount: 14, IsSimulated: true, CreatedAt: daysAgo(2), UpdatedAt: hoursAgo(18),
	}
	r8 := domain.Report{
		ID: uuid.NewString(), TrackingCode: "CVR-2027-0008", ReporterID: uCitizen.ID,
		CategoryID: catSafe.ID, RegionID: rBanyumanik.ID,
		Title: "Cermin Cembung Tikungan Gang Ngesrep Timur Rusak",
		Description: "Cermin lalu lintas di pertigaan sempit pecah tertabrak truk proyek sehingga visibilitas kendaraan dari dua arah tertutup.",
		Urgency: "medium", Status: "submitted", Actionability: "unclassified",
		Latitude: -7.0609, Longitude: 110.4204, AddressText: "Jl. Ngesrep Timur V, Banyumanik",
		SupportCount: 6, IsSimulated: true, IsAnonymous: true, CreatedAt: hoursAgo(8), UpdatedAt: hoursAgo(8),
	}

	reports := []domain.Report{r1, r2, r3, r4, r5, r6, r7, r8}
	if err := db.Create(&reports).Error; err != nil {
		return err
	}

	// Report Media
	media := []domain.ReportMedia{
		{ID: uuid.NewString(), ReportID: r1.ID, FileURL: "/uploads/demo-park-before.svg", Stage: "before", Caption: "Kondisi awal taman RW 04 penuh sampah", UploadedBy: uCitizen.ID, CreatedAt: daysAgo(29)},
		{ID: uuid.NewString(), ReportID: r1.ID, FileURL: "/uploads/demo-park-after.svg", Stage: "after", Caption: "Sesudah aksi bersih & penanaman oleh 24 relawan", UploadedBy: uCommunity.ID, CreatedAt: res22},
		{ID: uuid.NewString(), ReportID: r2.ID, FileURL: "/uploads/demo-river-before.svg", Stage: "before", Caption: "Sedimen menyumbat aliran drainase", UploadedBy: uCitizen2.ID, CreatedAt: daysAgo(19)},
		{ID: uuid.NewString(), ReportID: r2.ID, FileURL: "/uploads/demo-river-after.svg", Stage: "after", Caption: "Aliran kembali lancar usai aksi kolaboratif", UploadedBy: uCommunity.ID, CreatedAt: res12},
		{ID: uuid.NewString(), ReportID: r4.ID, FileURL: "/uploads/demo-streetlamp.svg", Stage: "initial", Caption: "Kondisi PJU padam malam hari", UploadedBy: uCitizen2.ID, CreatedAt: daysAgo(7)},
	}
	if err := db.Create(&media).Error; err != nil {
		return err
	}

	// Report Status Logs (full audit trail)
	statusLogs := []domain.ReportStatusLog{
		{ID: uuid.NewString(), ReportID: r1.ID, FromStatus: "", ToStatus: "submitted", ActorUserID: uCitizen.ID, Note: "Laporan awal dikirimkan oleh warga RW 04.", CreatedAt: daysAgo(29)},
		{ID: uuid.NewString(), ReportID: r1.ID, FromStatus: "submitted", ToStatus: "verified", ActorUserID: uAdmin.ID, Note: "Terverifikasi valid & diklasifikasikan sebagai community_solvable untuk Action Network.", CreatedAt: v28},
		{ID: uuid.NewString(), ReportID: r1.ID, FromStatus: "verified", ToStatus: "in_progress", ActorUserID: uCommunity.ID, ActorOrgID: &orgComm1.ID, Note: "CIVORA Action Network: Komunitas Hijau Tembalang menginisiasi Aksi Bersih Taman RW 04.", CreatedAt: daysAgo(25)},
		{ID: uuid.NewString(), ReportID: r1.ID, FromStatus: "in_progress", ToStatus: "resolved", ActorUserID: uCommunity.ID, ActorOrgID: &orgComm1.ID, Note: "Diselesaikan melalui aksi kolaboratif 24 relawan (72 jam kontribusi) dengan dokumentasi Before/After.", EvidenceURL: "/uploads/demo-park-after.svg", CreatedAt: res22},

		{ID: uuid.NewString(), ReportID: r2.ID, FromStatus: "", ToStatus: "submitted", ActorUserID: uCitizen2.ID, Note: "Laporan saluran tersumbat dikirimkan.", CreatedAt: daysAgo(19)},
		{ID: uuid.NewString(), ReportID: r2.ID, FromStatus: "submitted", ToStatus: "verified", ActorUserID: uAdmin.ID, Note: "Terverifikasi hybrid: membutuhkan pengerukan sedimen komunitas dan pemantauan instansi.", CreatedAt: v18},
		{ID: uuid.NewString(), ReportID: r2.ID, FromStatus: "verified", ToStatus: "in_progress", ActorUserID: uCommunity.ID, ActorOrgID: &orgComm2.ID, Note: "Relawan Peduli Sungai Kaligarang membuka kegiatan pembersihan saluran sekunder.", CreatedAt: daysAgo(15)},
		{ID: uuid.NewString(), ReportID: r2.ID, FromStatus: "in_progress", ToStatus: "resolved", ActorUserID: uCommunity.ID, ActorOrgID: &orgComm2.ID, Note: "Saluran sepanjang 320m telah dibersihkan dari sedimen dan sampah plastik.", EvidenceURL: "/uploads/demo-river-after.svg", CreatedAt: res12},

		{ID: uuid.NewString(), ReportID: r3.ID, FromStatus: "", ToStatus: "submitted", ActorUserID: uCitizen.ID, Note: "Laporan titik sampah liar dikirimkan warga.", CreatedAt: daysAgo(5)},
		{ID: uuid.NewString(), ReportID: r3.ID, FromStatus: "submitted", ToStatus: "verified", ActorUserID: uAdmin.ID, Note: "Laporan terverifikasi! Terbuka di CIVORA Action Network untuk aksi gotong royong komunitas.", CreatedAt: v4},

		{ID: uuid.NewString(), ReportID: r4.ID, FromStatus: "", ToStatus: "submitted", ActorUserID: uCitizen2.ID, Note: "Laporan PJU padam dikirimkan warga.", CreatedAt: daysAgo(7)},
		{ID: uuid.NewString(), ReportID: r4.ID, FromStatus: "submitted", ToStatus: "verified", ActorUserID: uAdmin.ID, Note: "Terverifikasi prioritas kritis karena faktor keselamatan malam hari.", CreatedAt: v6},
		{ID: uuid.NewString(), ReportID: r4.ID, FromStatus: "verified", ToStatus: "forwarded_to_authority", ActorUserID: uAdmin.ID, ActorOrgID: &orgAuth.ID, Note: "Diteruskan ke Mitra Simulasi Layanan Infrastruktur Semarang untuk penggantian komponen listrik PJU.", CreatedAt: daysAgo(5)},

		{ID: uuid.NewString(), ReportID: r5.ID, FromStatus: "", ToStatus: "submitted", ActorUserID: uCitizen.ID, Note: "Laporan kondisi area bermain gersang dikirimkan.", CreatedAt: daysAgo(8)},
		{ID: uuid.NewString(), ReportID: r5.ID, FromStatus: "submitted", ToStatus: "verified", ActorUserID: uAdmin.ID, Note: "Terverifikasi hybrid untuk kolaborasi penghijauan.", CreatedAt: v6},
		{ID: uuid.NewString(), ReportID: r5.ID, FromStatus: "verified", ToStatus: "in_progress", ActorUserID: uCommunity.ID, ActorOrgID: &orgEdu.ID, Note: "UKM Pengabdian Masyarakat Kampus Semarang menjadwalkan aksi penanaman pohon & donasi tempat sampah terpilah.", CreatedAt: daysAgo(2)},

		{ID: uuid.NewString(), ReportID: r6.ID, FromStatus: "", ToStatus: "submitted", ActorUserID: uCitizen2.ID, Note: "Laporan jalan berlubang dikirimkan.", CreatedAt: daysAgo(3)},
		{ID: uuid.NewString(), ReportID: r6.ID, FromStatus: "submitted", ToStatus: "verified", ActorUserID: uAdmin.ID, Note: "Foto dan koordinat valid. Membutuhkan penanganan teknis pengaspalan instansi berwenang.", CreatedAt: v2},

		{ID: uuid.NewString(), ReportID: r7.ID, FromStatus: "", ToStatus: "submitted", ActorUserID: uCitizen.ID, Note: "Laporan fasilitas halte dikirimkan.", CreatedAt: daysAgo(2)},
		{ID: uuid.NewString(), ReportID: r7.ID, FromStatus: "submitted", ToStatus: "under_review", ActorUserID: uAdmin.ID, Note: "Sedang diverifikasi kelengkapan foto detail dan titik halte.", CreatedAt: hoursAgo(18)},

		{ID: uuid.NewString(), ReportID: r8.ID, FromStatus: "", ToStatus: "submitted", ActorUserID: uCitizen.ID, Note: "Laporan anonim diterima sistem.", CreatedAt: hoursAgo(8)},
	}
	if err := db.Create(&statusLogs).Error; err != nil {
		return err
	}

	// Report Comments
	reportComments := []domain.ReportComment{
		{ID: uuid.NewString(), ReportID: r3.ID, UserID: uCitizen2.ID, Body: "Saya lewat sini setiap pagi, bau sampahnya makin terasa saat siang. Siap ikut kalau ada jadwal kerja bakti akhir pekan.", IsOfficial: false, CreatedAt: daysAgo(3)},
		{ID: uuid.NewString(), ReportID: r4.ID, UserID: uAuthority.ID, OrganizationID: &orgAuth.ID, Body: "[Simulasi Mitra] Tim teknis kelistrikan dijadwalkan melakukan inspeksi panel PJU pada minggu ini.", IsOfficial: true, CreatedAt: daysAgo(4)},
	}
	if err := db.Create(&reportComments).Error; err != nil {
		return err
	}

	// 6. Activities (2 completed with impact reports, 2 open for volunteer registration)
	act1 := domain.Activity{
		ID: uuid.NewString(), OrganizationID: orgComm1.ID, LinkedReportID: &r1.ID,
		CategoryID: catActClean.ID, RegionID: rTembalang.ID,
		Title: "Aksi Bersih & Revitalisasi Taman RW 04 Tembalang",
		Description: "Pembersihan sampah plastik, pemangkasan semak liar, perbaikan bangku taman, dan normalisasi saluran tepi taman bersama warga RW 04.",
		StartAt: daysAgo(23), EndAt: daysAgo(23).Add(4 * time.Hour),
		Latitude: r1.Latitude, Longitude: r1.Longitude, LocationName: r1.AddressText,
		VolunteerQuota: 25, RegisteredCount: 24, Status: "completed", IsSimulated: true, CreatedAt: daysAgo(25),
	}
	act2 := domain.Activity{
		ID: uuid.NewString(), OrganizationID: orgComm2.ID, LinkedReportID: &r2.ID,
		CategoryID: catActClean.ID, RegionID: rBanyumanik.ID,
		Title: "Gotong Royong Normalisasi Saluran Sekunder Banyumanik",
		Description: "Pengerukan sedimen ringan, pengangkutan sampah sumbatan, dan pemasangan jaring perangkap sampah sementara di titik kritis.",
		StartAt: daysAgo(13), EndAt: daysAgo(13).Add(4 * time.Hour),
		Latitude: r2.Latitude, Longitude: r2.Longitude, LocationName: r2.AddressText,
		VolunteerQuota: 30, RegisteredCount: 19, Status: "completed", IsSimulated: true, CreatedAt: daysAgo(15),
	}
	act3 := domain.Activity{
		ID: uuid.NewString(), OrganizationID: orgEdu.ID, LinkedReportID: &r5.ID,
		CategoryID: catActGreen.ID, RegionID: rPedurungan.ID,
		Title: "Penanaman 15 Pohon Peneduh & Edukasi Pilah Sampah Balai RW 09",
		Description: "Menjawab laporan CVR-2027-0005: mahasiswa dan warga berkolaborasi menanam bibit tabebuya/ketapang kencana serta memasang 3 set tempat sampah terpilah.",
		StartAt: now.Add(4 * 24 * time.Hour), EndAt: now.Add(4*24*time.Hour + 3*time.Hour),
		Latitude: r5.Latitude, Longitude: r5.Longitude, LocationName: r5.AddressText,
		VolunteerQuota: 20, RegisteredCount: 2, Status: "open", IsSimulated: true, CreatedAt: daysAgo(2),
	}
	act4 := domain.Activity{
		ID: uuid.NewString(), OrganizationID: orgComm1.ID, LinkedReportID: nil,
		CategoryID: catActEdu.ID, RegionID: rTembalang.ID,
		Title: "Klinik Kompos Rumah Tangga & Pengumpulan Minyak Jelantah",
		Description: "Workshop praktis pembuatan kompos skala ember tumpuk bagi warga Tembalang untuk mengurangi timbulan sampah organik ke TPA.",
		StartAt: now.Add(7 * 24 * time.Hour), EndAt: now.Add(7*24*time.Hour + 3*time.Hour),
		Latitude: -7.0561, Longitude: 110.4342, LocationName: "Balai Kelurahan Tembalang",
		VolunteerQuota: 30, RegisteredCount: 1, Status: "open", IsSimulated: true, CreatedAt: daysAgo(1),
	}
	acts := []domain.Activity{act1, act2, act3, act4}
	if err := db.Create(&acts).Error; err != nil {
		return err
	}

	regs := []domain.ActivityRegistration{
		{ID: uuid.NewString(), ActivityID: act1.ID, UserID: uCitizen.ID, Status: "attended", RegisteredAt: daysAgo(24), CheckedInAt: &res22},
		{ID: uuid.NewString(), ActivityID: act1.ID, UserID: uCitizen2.ID, Status: "attended", RegisteredAt: daysAgo(24), CheckedInAt: &res22},
		{ID: uuid.NewString(), ActivityID: act2.ID, UserID: uCitizen2.ID, Status: "attended", RegisteredAt: daysAgo(14), CheckedInAt: &res12},
		{ID: uuid.NewString(), ActivityID: act3.ID, UserID: uCitizen.ID, Status: "registered", Note: "Membawa cangkul kecil & sarung tangan", RegisteredAt: daysAgo(1)},
		{ID: uuid.NewString(), ActivityID: act3.ID, UserID: uCitizen2.ID, Status: "registered", RegisteredAt: hoursAgo(14)},
		{ID: uuid.NewString(), ActivityID: act4.ID, UserID: uCitizen2.ID, Status: "registered", RegisteredAt: hoursAgo(10)},
	}
	if err := db.Create(&regs).Error; err != nil {
		return err
	}

	impacts := []domain.ActivityImpactReport{
		{
			ID: uuid.NewString(), ActivityID: act1.ID,
			Summary: "Berhasil membersihkan 420 kg sampah plastik dan daun, merapikan area bermain anak, serta membuka sumbatan saluran tepi taman RW 04 bersama 24 relawan.",
			AttendedCount: 24, TotalVolunteerHours: 72,
			BeforePhotoURL: "/uploads/demo-park-before.svg", AfterPhotoURL: "/uploads/demo-park-after.svg",
			MetricsJSON: `{"sampah_terangkut_kg":420,"relawan_hadir":24}`,
			PublishedBy: uCommunity.ID, PublishedAt: res22,
		},
		{
			ID: uuid.NewString(), ActivityID: act2.ID,
			Summary: "Normalisasi 320 meter saluran sekunder di Karangrejo bersama 19 relawan dan dukungan peralatan warga. Aliran air kembali lancar saat hujan lebat.",
			AttendedCount: 19, TotalVolunteerHours: 66.5,
			BeforePhotoURL: "/uploads/demo-river-before.svg", AfterPhotoURL: "/uploads/demo-river-after.svg",
			MetricsJSON: `{"saluran_dibersihkan_meter":320,"relawan_hadir":19}`,
			PublishedBy: uCommunity.ID, PublishedAt: res12,
		},
	}
	if err := db.Create(&impacts).Error; err != nil {
		return err
	}

	// 7. Proposals (CIVORA Voice)
	p1 := domain.Proposal{
		ID: uuid.NewString(), AuthorID: uCitizen.ID, CategoryID: catPropInfra.ID, RegionID: rTembalang.ID,
		Title: "Penambahan Lampu Jalan Tenaga Surya & Jalur Reflektif di Ruas Kampus Tembalang",
		ProblemContext: "Beberapa ruas penghubung kos mahasiswa dan permukiman masih gelap pada malam hari serta sering terdampak pemadaman lokal.",
		ProposedSolution: "Pemasangan PJU tenaga surya di 12 titik rawan serta pengecatan marka reflektif oleh tim teknis dinas dan pengawasan warga.",
		ExpectedImpact: "Menurunkan risiko kecelakaan lalu lintas malam hari dan meningkatkan rasa aman pejalan kaki hingga 2.000+ mahasiswa & warga.",
		Latitude: -7.0522, Longitude: 110.4399, AddressText: "Koridor Banjarsari - Prof. Soedarto, Tembalang",
		Status: "responded", SupportCount: 142, IsSimulated: true, CreatedAt: daysAgo(15), UpdatedAt: daysAgo(3),
	}
	p2 := domain.Proposal{
		ID: uuid.NewString(), AuthorID: uCitizen2.ID, CategoryID: catPropGreen.ID, RegionID: rBanyumanik.ID,
		Title: "Pengembangan Taman Saku (Pocket Park) Ramah Lansia di Lahan Eks TPS Banyumanik",
		ProblemContext: "Lahan bekas tempat pembuangan sementara yang sudah dipindah kini terbengkalai dan kumuh.",
		ProposedSolution: "Mengubah lahan menjadi taman saku dengan bangku taman, jalur refleksi batu alam, dan biopori resapan air hujan.",
		ExpectedImpact: "Mengurangi genangan lokal sekaligus menghadirkan ruang interaksi sosial antargenerasi.",
		Latitude: -7.0650, Longitude: 110.4178, AddressText: "Jl. Sukun Raya, Banyumanik",
		Status: "under_review", SupportCount: 96, IsSimulated: true, CreatedAt: daysAgo(10), UpdatedAt: daysAgo(4),
	}
	p3 := domain.Proposal{
		ID: uuid.NewString(), AuthorID: uCitizen.ID, CategoryID: catPropEdu.ID, RegionID: rPedurungan.ID,
		Title: "Pojok Literasi Digital & Bimbingan Belajar Gratis Akhir Pekan di Balai RW",
		ProblemContext: "Banyak anak usia SD-SMP di kawasan padat belum memiliki ruang belajar tenang dan pendampingan literasi digital aman.",
		ProposedSolution: "Kolaborasi relawan mahasiswa dan komunitas untuk membuka kelas akhir pekan 2x/bulan memanfaatkan balai warga yang kosong.",
		ExpectedImpact: "Meningkatkan akses pendampingan belajar bagi 60+ anak tanpa membebani anggaran daerah.",
		Latitude: -7.0082, Longitude: 110.4690, AddressText: "Balai RW 09 Pedurungan",
		Status: "adopted", SupportCount: 118, IsSimulated: true, CreatedAt: daysAgo(20), UpdatedAt: daysAgo(5),
	}
	p4 := domain.Proposal{
		ID: uuid.NewString(), AuthorID: uCitizen2.ID, CategoryID: catPropInfra.ID, RegionID: rSemteng.ID,
		Title: "Ramp Ramah Kursi Roda & Guiding Block Terintegrasi di Trotoar Jl. Pemuda",
		ProblemContext: "Beberapa ujung trotoar masih memiliki selisih ketinggian 18cm tanpa ramp landai untuk penyandang disabilitas dan pengguna stroller.",
		ProposedSolution: "Audit titik trotoar oleh komunitas disabilitas bersama dinas terkait untuk prioritas perbaikan ramp aksesibel.",
		ExpectedImpact: "Mobilitas pejalan kaki yang setara dan aman di pusat kota.",
		Latitude: -6.9815, Longitude: 110.4142, AddressText: "Koridor Jl. Pemuda, Semarang Tengah",
		Status: "open", SupportCount: 74, IsSimulated: true, CreatedAt: daysAgo(4), UpdatedAt: daysAgo(4),
	}
	proposals := []domain.Proposal{p1, p2, p3, p4}
	if err := db.Create(&proposals).Error; err != nil {
		return err
	}

	propComments := []domain.ProposalComment{
		{ID: uuid.NewString(), ProposalID: p1.ID, UserID: uCitizen2.ID, Body: "Sangat mendukung! Titik tikungan dekat minimarket juga sangat membutuhkan cermin cembung tambahan.", IsOfficialResponse: false, CreatedAt: daysAgo(10)},
		{ID: uuid.NewString(), ProposalID: p1.ID, UserID: uAuthority.ID, OrganizationID: &orgAuth.ID, Body: "[Tanggapan Simulasi Mitra] Usulan telah masuk daftar kajian teknis pemetaan titik gelap wilayah Tembalang untuk triwulan berikutnya. Catatan: dukungan publik menjadi masukan prioritas untuk verifikasi lapangan.", IsOfficialResponse: true, CreatedAt: daysAgo(3)},
	}
	if err := db.Create(&propComments).Error; err != nil {
		return err
	}

	// 8. Public Services (CIVORA Service) with explicit Source & Validation Metadata
	svcs := []domain.PublicService{
		{
			ID: uuid.NewString(), CategoryID: catSvcAdmin.ID, RegionID: rSemteng.ID, AuthorityOrgID: &orgAuth.ID,
			Name: "Penerbitan & Pembaruan KTP-el / Kartu Keluarga",
			AgencyName: "Mal Pelayanan Publik & Disdukcapil (Simulasi Referensi)",
			Summary: "Panduan terpadu pengurusan perekaman KTP elektronik, pembaruan data Kartu Keluarga, dan aktivasi Identitas Kependudukan Digital (IKD).",
			RequirementsJSON: `["Kartu Keluarga asli / salinan terbaru","Surat keterangan domisili (khusus pindah datang)","Nomor ponsel aktif & email untuk aktivasi IKD","Surat kehilangan kepolisian (jika KTP hilang)"]`,
			ProceduresJSON: `["Ambil nomor antrean layanan kependudukan secara daring atau di loket MPP","Verifikasi berkas oleh petugas loket dan pemindaian biometrik bila diperlukan","Pantau status cetak melalui resi antrean","Ambil dokumen fisik atau cek dokumen digital pada aplikasi IKD"]`,
			OperatingHours: "Senin–Kamis 08.00–15.00 WIB, Jumat 08.00–11.30 WIB",
			AddressText: "Jl. Pemuda No. 148, Semarang Tengah", Latitude: -6.9810, Longitude: 110.4139,
			OfficialContact: "Call Center 1500-xxx / layanan@disdukcapil-contoh.go.id",
			ExternalURL: "https://layanan-publik.example.id/adminduk",
			SourceName: "Direktori Simulasi Layanan Publik CIVORA (Mengacu Standar Pelayanan MPP)",
			SourceURL: "https://layanan-publik.example.id/sumber-adminduk",
			ValidationStatus: "verified", LastVerifiedAt: daysAgo(7), IsSimulated: true,
		},
		{
			ID: uuid.NewString(), CategoryID: catSvcHealth.ID, RegionID: rTembalang.ID, AuthorityOrgID: &orgAuth.ID,
			Name: "Layanan Kesehatan Primer & Posyandu Integrasi Puskesmas Tembalang",
			AgencyName: "Puskesmas Kecamatan Tembalang (Simulasi Referensi)",
			Summary: "Informasi jadwal poli umum, pemeriksaan ibu & anak, imunisasi dasar, serta rujukan BPJS Kesehatan tingkat pertama.",
			RequirementsJSON: `["KTP / KIA pasien","Kartu BPJS Kesehatan / KIS aktif (jika peserta JKN)","Buku KIA untuk layanan ibu dan balita"]`,
			ProceduresJSON: `["Daftar melalui loket pendaftaran pagi atau kanal antrean online FKTP","Lakukan skrining awal di meja perawat","Konsultasi dokter di poli tujuan","Ambil obat di instalasi farmasi atau surat rujukan bila diperlukan"]`,
			OperatingHours: "Senin–Sabtu 07.30–14.00 WIB (UGD 24 Jam untuk puskesmas rawat inap)",
			AddressText: "Jl. Prof. Soedarto, Tembalang", Latitude: -7.0542, Longitude: 110.4375,
			OfficialContact: "(024) 747-xxxx",
			ExternalURL: "https://layanan-publik.example.id/puskesmas-tembalang",
			SourceName: "Direktori Simulasi Layanan Publik CIVORA (Referensi FKTP)",
			SourceURL: "https://layanan-publik.example.id/sumber-fktp",
			ValidationStatus: "verified", LastVerifiedAt: daysAgo(10), IsSimulated: true,
		},
		{
			ID: uuid.NewString(), CategoryID: catSvcPermit.ID, RegionID: rCity.ID, AuthorityOrgID: &orgAuth.ID,
			Name: "Pelaporan Kerusakan PJU & Permohonan Pemangkasan Pohon Rawan Tumbang",
			AgencyName: "Layanan Infrastruktur & Pertamanan Kota (Simulasi Referensi)",
			Summary: "Prosedur resmi pelaporan lampu penerangan jalan mati serta permohonan perantingan pohon yang membahayakan kabel atau pengguna jalan.",
			RequirementsJSON: `["Foto kondisi terkini beserta patokan lokasi jelas","Titik koordinat atau nama jalan lengkap","Kontak pelapor yang dapat dihubungi tim survei"]`,
			ProceduresJSON: `["Kirim laporan melalui CIVORA Report atau kanal resmi dinas terkait","Tim teknis melakukan verifikasi tingkat risiko (kritis/reguler)","Penjadwalan unit crane/kelistrikan lapangan","Publikasi status penyelesaian beserta dokumentasi"]`,
			OperatingHours: "Senin–Jumat 08.00–16.00 WIB (Siaga Darurat Pohon Tumbang 24 Jam)",
			AddressText: "Pusat Koordinasi Infrastruktur Kota Semarang", Latitude: -6.9932, Longitude: 110.4203,
			OfficialContact: "Layanan Siaga 112",
			ExternalURL: "https://layanan-publik.example.id/pju-pertamanan",
			SourceName: "Direktori Simulasi Layanan Publik CIVORA",
			SourceURL: "https://layanan-publik.example.id/sumber-pju",
			ValidationStatus: "verified", LastVerifiedAt: daysAgo(5), IsSimulated: true,
		},
		{
			ID: uuid.NewString(), CategoryID: catSvcHealth.ID, RegionID: rBanyumanik.ID,
			Name: "Layanan Donor Darah & Kesiapsiagaan Bencana Komunitas",
			AgencyName: "Unit Donor Darah & Relawan Siaga (Simulasi Referensi)",
			Summary: "Informasi jadwal donor darah keliling, syarat pendonor, serta kanal koordinasi relawan saat cuaca ekstrem dan genangan banjir.",
			RequirementsJSON: `["Usia 17–60 tahun dengan berat badan minimal 45 kg","Kartu identitas resmi (KTP/SIM)","Kondisi fisik sehat dan cukup istirahat"]`,
			ProceduresJSON: `["Cek jadwal kegiatan donor terdekat di CIVORA Community atau situs UDD","Registrasi dan isi formulir skrining kesehatan","Pemeriksaan hemoglobin dan tekanan darah oleh petugas medis","Proses donor darah ±10 menit dan istirahat sejenak"]`,
			OperatingHours: "Setiap hari 08.00–20.00 WIB",
			AddressText: "Jl. Mgr. Sugiyopranoto / Posko Banyumanik", Latitude: -7.0645, Longitude: 110.4112,
			OfficialContact: "(024) 354-xxxx",
			ExternalURL: "https://layanan-publik.example.id/donor-darah",
			SourceName: "Direktori Simulasi Layanan Publik CIVORA",
			SourceURL: "https://layanan-publik.example.id/sumber-udd",
			ValidationStatus: "verified", LastVerifiedAt: daysAgo(12), IsSimulated: true,
		},
		{
			ID: uuid.NewString(), CategoryID: catSvcPermit.ID, RegionID: rPedurungan.ID,
			Name: "Fasilitasi Bank Sampah Induk & Penjemputan Sampah Terpilah Komunitas",
			AgencyName: "Pusat Pengelolaan Sampah Terpadu Wilayah (Simulasi Referensi)",
			Summary: "Layanan kemitraan bagi RW dan komunitas yang ingin membentuk bank sampah unit serta penjadwalan angkut sampah anorganik terpilah.",
			RequirementsJSON: `["Surat pengajuan pengurus RW atau komunitas terverifikasi","Daftar minimal 15 rumah tangga nasabah awal","Lokasi titik kumpul sementara yang aman"]`,
			ProceduresJSON: `["Ajukan kemitraan melalui formulir atau kontak bank sampah induk","Pendampingan pemilahan dan pencatatan timbangan","Penjadwalan pengangkutan rutin setiap 2 minggu","Laporan volume pengurangan sampah ke TPA"]`,
			OperatingHours: "Senin–Sabtu 08.00–15.00 WIB",
			AddressText: "Kawasan Pedurungan Tengah, Semarang", Latitude: -7.0110, Longitude: 110.4685,
			OfficialContact: "0811-2700-xxxx",
			ExternalURL: "https://layanan-publik.example.id/bank-sampah",
			SourceName: "Direktori Simulasi Layanan Publik CIVORA",
			SourceURL: "https://layanan-publik.example.id/sumber-bsi",
			ValidationStatus: "needs_review", LastVerifiedAt: daysAgo(35), IsSimulated: true,
		},
	}
	if err := db.Create(&svcs).Error; err != nil {
		return err
	}

	// 9. Initial Notifications for Demo Users
	notifs := []domain.Notification{
		{
			ID: uuid.NewString(), UserID: uCitizen.ID, Type: "report_resolved",
			Title: "Laporan CVR-2027-0001 telah diselesaikan!",
			Body:  "Komunitas Hijau Tembalang mempublikasikan dokumentasi Before/After Aksi Bersih Taman RW 04.",
			ReferenceType: "report", ReferenceID: r1.ID, CreatedAt: res22,
		},
		{
			ID: uuid.NewString(), UserID: uCommunity.ID, Type: "action_network",
			Title: "1 Laporan Baru Terbuka di Action Network",
			Body:  fmt.Sprintf("%s (%s) menunggu inisiasi aksi komunitas.", r3.TrackingCode, r3.Title),
			ReferenceType: "report", ReferenceID: r3.ID, CreatedAt: v4,
		},
		{
			ID: uuid.NewString(), UserID: uAdmin.ID, Type: "organization_verification",
			Title: "Permohonan Verifikasi Organisasi Baru",
			Body:  "Forum Pemuda Pedurungan Bergerak mengajukan verifikasi komunitas.",
			ReferenceType: "organization", ReferenceID: orgPending.ID, CreatedAt: daysAgo(2),
		},
	}
	if err := db.Create(&notifs).Error; err != nil {
		return err
	}

	return nil
}
