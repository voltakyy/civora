# Panduan Deployment CIVORA di VPS (Local Database)

Panduan ini dirancang untuk deployment CIVORA di VPS Linux (Ubuntu/Debian/Arch) menggunakan **database PostgreSQL lokal** di dalam VPS (bukan managed database eksternal) sehingga biaya rendah, latensi nol, dan kontrol penuh.

---

## Opsi 1 — Docker Compose (Direkomendasikan untuk VPS)

Seluruh stack (`postgres:16-alpine`, Go API `civora-api`, dan Next.js `civora-web`) berjalan dalam satu VPS dengan volume lokal persisten.

### 1. Persiapan Server
```bash
sudo apt update && sudo apt install -y docker.io docker-compose-plugin git
```

### 2. Konfigurasi Environment
```bash
cd /opt/civora
cp .env.example .env
# Edit JWT_SECRET dan POSTGRES_PASSWORD dengan nilai acak yang kuat!
nano .env
```

### 3. Build & Jalankan
```bash
docker compose up -d --build
docker compose ps
docker compose logs -f api
```
Aplikasi akan berjalan di:
- Frontend Web: `http://IP_VPS:3000`
- Backend API: `http://IP_VPS:8080`
- PostgreSQL Lokal: volume `civora_pg_data` (hanya terekspos di network internal Docker)
- Uploads Lokal: volume `civora_uploads`

### 4. Reverse Proxy HTTPS (Caddy — Otomatis SSL Let's Encrypt)
```caddyfile
civora.domainanda.id {
    reverse_proxy /api/v1/* 127.0.0.1:8080
    reverse_proxy /uploads/* 127.0.0.1:8080
    reverse_proxy /* 127.0.0.1:3000
}
```

---

## Opsi 2 — Tanpa Docker (Systemd + SQLite Lokal / PostgreSQL Lokal)

Jika VPS memiliki RAM terbatas (mis. 1 GB) dan ingin menjalankan binary langsung tanpa Docker:

1. Build backend Go:
   ```bash
   cd apps/api
   go build -o /usr/local/bin/civora-api ./cmd/server
   ```
2. Build frontend Next.js:
   ```bash
   cd apps/web
   npm ci && npm run build
   ```
3. Jalankan `civora-api` dengan `DB_DRIVER=sqlite` (`DATABASE_URL=/var/lib/civora/civora.db`) **atau** `DB_DRIVER=postgres` menuju PostgreSQL lokal (`postgresql://civora:password@127.0.0.1:5432/civora?sslmode=disable`).
4. Jalankan `civora-web` (`node .next/standalone/server.js` pada port 3000 dengan `API_INTERNAL_URL=http://127.0.0.1:8080`) di bawah `systemd` dan arahkan Nginx/Caddy ke port 3000.

---

## Backup Database Lokal Berkala
Untuk PostgreSQL Docker:
```bash
docker exec civora-postgres pg_dump -U civora civora > backup_$(date +%F).sql
```
Untuk SQLite lokal:
```bash
sqlite3 ./data/civora.db ".backup './data/backup_$(date +%F).db'"
```
