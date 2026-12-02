.PHONY: dev test build vps-up vps-down backup-sqlite backup-postgres

dev:
	./scripts/start-local.sh

test:
	cd apps/api && go test -v ./...
	cd apps/web && npx tsc --noEmit

build:
	cd apps/api && go build -o bin/civora-api ./cmd/server
	cd apps/web && npm run build

vps-up:
	docker compose up -d --build

vps-down:
	docker compose down

backup-sqlite:
	@mkdir -p backups
	sqlite3 apps/api/data/civora.db ".backup 'backups/civora_$(shell date +%F_%H%M).db'"

backup-postgres:
	@mkdir -p backups
	docker exec civora-postgres pg_dump -U civora civora > backups/civora_$(shell date +%F_%H%M).sql
