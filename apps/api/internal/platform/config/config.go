package config

import (
	"os"
	"strings"
)

type Config struct {
	Port         string
	DBDriver     string
	DatabaseURL  string
	JWTSecret    string
	UploadDir    string
	CORSOrigins  []string
	CookieSecure bool
}

func Load() Config {
	port := getEnv("PORT", "8080")
	dbURL := getEnv("DATABASE_URL", "./data/civora.db")
	dbDriver := strings.ToLower(getEnv("DB_DRIVER", ""))
	if dbDriver == "" {
		if strings.HasPrefix(dbURL, "postgres://") || strings.HasPrefix(dbURL, "postgresql://") {
			dbDriver = "postgres"
		} else {
			dbDriver = "sqlite"
		}
	}

	corsRaw := getEnv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
	var corsOrigins []string
	for _, item := range strings.Split(corsRaw, ",") {
		trimmed := strings.TrimSpace(item)
		if trimmed != "" {
			corsOrigins = append(corsOrigins, trimmed)
		}
	}

	return Config{
		Port:         port,
		DBDriver:     dbDriver,
		DatabaseURL:  dbURL,
		JWTSecret:    getEnv("JWT_SECRET", "civora_local_dev_secret_change_in_production_2027"),
		UploadDir:    getEnv("UPLOAD_DIR", "./data/uploads"),
		CORSOrigins:  corsOrigins,
		CookieSecure: strings.EqualFold(getEnv("COOKIE_SECURE", "false"), "true"),
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
