package db

import (
	"fmt"
	"os"
	"path/filepath"

	"civora/api/internal/domain"
	"civora/api/internal/platform/config"

	"github.com/glebarez/sqlite"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

func Open(cfg config.Config) (*gorm.DB, error) {
	var dialector gorm.Dialector
	if cfg.DBDriver == "postgres" {
		dialector = postgres.Open(cfg.DatabaseURL)
	} else {
		if cfg.DatabaseURL != ":memory:" {
			dir := filepath.Dir(cfg.DatabaseURL)
			if err := os.MkdirAll(dir, 0o755); err != nil {
				return nil, fmt.Errorf("create db directory: %w", err)
			}
		}
		dialector = sqlite.Open(cfg.DatabaseURL)
	}

	gdb, err := gorm.Open(dialector, &gorm.Config{
		Logger: logger.Default.LogMode(logger.Warn),
	})
	if err != nil {
		return nil, fmt.Errorf("open database (%s): %w", cfg.DBDriver, err)
	}

	if cfg.DBDriver == "sqlite" {
		sqlDB, err := gdb.DB()
		if err != nil {
			return nil, err
		}
		// Keep single-writer friendly pragmas for WAL concurrency.
		if _, err := sqlDB.Exec(`PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;`); err != nil {
			return nil, fmt.Errorf("sqlite pragmas: %w", err)
		}
	}

	if err := gdb.AutoMigrate(
		&domain.User{},
		&domain.RefreshToken{},
		&domain.Region{},
		&domain.Category{},
		&domain.Organization{},
		&domain.OrganizationMember{},
		&domain.Report{},
		&domain.ReportMedia{},
		&domain.ReportStatusLog{},
		&domain.ReportSupport{},
		&domain.ReportComment{},
		&domain.Activity{},
		&domain.ActivityRegistration{},
		&domain.ActivityImpactReport{},
		&domain.Proposal{},
		&domain.ProposalVote{},
		&domain.ProposalComment{},
		&domain.PublicService{},
		&domain.Notification{},
		&domain.AuditLog{},
	); err != nil {
		return nil, fmt.Errorf("automigrate: %w", err)
	}

	return gdb, nil
}
