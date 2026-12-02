package main

import (
	"log"

	"civora/api/internal/platform/config"
	"civora/api/internal/platform/db"
	"civora/api/internal/seed"
	"civora/api/internal/server"
)

func main() {
	cfg := config.Load()
	gdb, err := db.Open(cfg)
	if err != nil {
		log.Fatalf("database init failed: %v", err)
	}

	if err := seed.SeedIfEmpty(gdb, cfg.UploadDir); err != nil {
		log.Fatalf("seed failed: %v", err)
	}

	e := server.NewEcho(gdb, cfg)
	addr := ":" + cfg.Port
	log.Printf("CIVORA API listening on %s (driver=%s)", addr, cfg.DBDriver)
	if err := e.Start(addr); err != nil {
		log.Fatalf("server error: %v", err)
	}
}
