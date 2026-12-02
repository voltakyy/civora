package reports

import (
	"testing"

	"civora/api/internal/platform/config"
	"civora/api/internal/platform/db"
	"civora/api/internal/seed"
)

func TestSuggestTriage(t *testing.T) {
	cfg := config.Config{
		DBDriver:    "sqlite",
		DatabaseURL: ":memory:",
		UploadDir:   t.TempDir(),
	}
	gdb, err := db.Open(cfg)
	if err != nil {
		t.Fatalf("open db: %v", err)
	}
	if err := seed.SeedIfEmpty(gdb, cfg.UploadDir); err != nil {
		t.Fatalf("seed: %v", err)
	}

	s1 := SuggestTriage(gdb, "Tumpukan sampah dan rumput liar di taman warga", "Kondisi kotor dan perlu kerja bakti pembersihan")
	if s1.Actionability != "community_solvable" {
		t.Errorf("expected community_solvable, got %s", s1.Actionability)
	}
	if s1.CategoryID == "" || s1.Disclaimer == "" {
		t.Errorf("expected category_id and disclaimer populated")
	}

	s2 := SuggestTriage(gdb, "Lubang aspal dalam membahayakan di jalan raya", "Rawan kecelakaan malam hari karena gelap total")
	if s2.Urgency != "critical" {
		t.Errorf("expected critical urgency, got %s", s2.Urgency)
	}
	if s2.Actionability != "authority_only" {
		t.Errorf("expected authority_only, got %s", s2.Actionability)
	}
}
