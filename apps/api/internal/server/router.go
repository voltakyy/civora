package server

import (
	"net/http"

	"civora/api/internal/modules/activities"
	"civora/api/internal/modules/admin"
	"civora/api/internal/modules/analytics"
	authmod "civora/api/internal/modules/auth"
	"civora/api/internal/modules/meta"
	"civora/api/internal/modules/organizations"
	"civora/api/internal/modules/proposals"
	"civora/api/internal/modules/reports"
	"civora/api/internal/modules/services"
	"civora/api/internal/modules/transparency"
	"civora/api/internal/modules/uploads"
	"civora/api/internal/modules/users"
	"civora/api/internal/platform/config"
	"civora/api/internal/platform/middleware"

	"github.com/labstack/echo/v4"
	echomw "github.com/labstack/echo/v4/middleware"
	"gorm.io/gorm"
)

func NewEcho(db *gorm.DB, cfg config.Config) *echo.Echo {
	e := echo.New()
	e.HideBanner = true
	e.HidePort = true

	e.Use(echomw.Recover())
	e.Use(echomw.LoggerWithConfig(echomw.LoggerConfig{
		Format: "${time_rfc3339} ${status} ${method} ${uri} (${latency_human})\n",
	}))
	e.Use(echomw.CORSWithConfig(echomw.CORSConfig{
		AllowOrigins:     cfg.CORSOrigins,
		AllowCredentials: true,
		AllowMethods:     []string{http.MethodGet, http.MethodPost, http.MethodPut, http.MethodPatch, http.MethodDelete, http.MethodOptions},
		AllowHeaders:     []string{echo.HeaderOrigin, echo.HeaderContentType, echo.HeaderAccept, echo.HeaderAuthorization},
	}))

	// Serve uploaded media and demo SVG assets
	e.Static("/uploads", cfg.UploadDir)

	e.GET("/healthz", func(c echo.Context) error {
		return c.JSON(http.StatusOK, map[string]string{
			"status":    "ok",
			"db_driver": cfg.DBDriver,
			"service":   "civora-api",
		})
	})

	authH := authmod.NewHandler(db, cfg)
	userH := users.NewHandler(db)
	orgH := organizations.NewHandler(db)
	metaH := meta.NewHandler(db)
	reportH := reports.NewHandler(db)
	actH := activities.NewHandler(db)
	propH := proposals.NewHandler(db)
	svcH := services.NewHandler(db)
	transH := transparency.NewHandler(db)
	analyticsH := analytics.NewHandler(db)
	uploadH := uploads.NewHandler(cfg)
	adminH := admin.NewHandler(db)

	v1 := e.Group("/api/v1")
	v1.Use(middleware.OptionalAuth(cfg.JWTSecret))

	// Auth
	v1.POST("/auth/register", authH.Register)
	v1.POST("/auth/login", authH.Login)
	v1.POST("/auth/refresh", authH.Refresh)
	v1.POST("/auth/logout", authH.Logout)
	v1.GET("/auth/me", authH.Me, middleware.RequireAuth(cfg.JWTSecret))

	// Users & Notifications
	v1.GET("/users/me/summary", userH.ContributionSummary, middleware.RequireAuth(cfg.JWTSecret))
	v1.PATCH("/users/me", userH.UpdateProfile, middleware.RequireAuth(cfg.JWTSecret))
	v1.GET("/notifications", userH.ListNotifications, middleware.RequireAuth(cfg.JWTSecret))
	v1.PATCH("/notifications/:id/read", userH.MarkNotificationRead, middleware.RequireAuth(cfg.JWTSecret))

	// Meta
	v1.GET("/categories", metaH.ListCategories)
	v1.GET("/regions", metaH.ListRegions)

	// Organizations
	v1.GET("/organizations", orgH.List)
	v1.GET("/organizations/:id", orgH.Get)
	v1.POST("/organizations", orgH.Create, middleware.RequireAuth(cfg.JWTSecret))
	v1.PATCH("/organizations/:id/verify", orgH.Verify, middleware.RequireAuth(cfg.JWTSecret), middleware.RequireAdmin())

	// Reports (CIVORA Report)
	v1.GET("/reports", reportH.List)
	v1.GET("/reports/duplicates/check", reportH.CheckDuplicates)
	v1.POST("/reports/triage/suggest", reportH.SuggestTriageHandler, middleware.RequireAuth(cfg.JWTSecret))
	v1.GET("/reports/:id", reportH.Get)
	v1.POST("/reports", reportH.Create, middleware.RequireAuth(cfg.JWTSecret))
	v1.PATCH("/reports/:id/status", reportH.UpdateStatus, middleware.RequireAuth(cfg.JWTSecret))
	v1.POST("/reports/:id/support", reportH.ToggleSupport, middleware.RequireAuth(cfg.JWTSecret))
	v1.POST("/reports/:id/comments", reportH.AddComment, middleware.RequireAuth(cfg.JWTSecret))

	// Action Network & Community Activities (CIVORA Action Network + Community)
	v1.GET("/action-network", actH.GetActionNetwork)
	v1.GET("/activities", actH.List)
	v1.GET("/activities/:id", actH.Get)
	v1.POST("/activities", actH.Create, middleware.RequireAuth(cfg.JWTSecret))
	v1.POST("/activities/:id/register", actH.RegisterVolunteer, middleware.RequireAuth(cfg.JWTSecret))
	v1.DELETE("/activities/:id/register", actH.CancelVolunteer, middleware.RequireAuth(cfg.JWTSecret))
	v1.PATCH("/activities/:id/registrations/:regId", actH.UpdateAttendance, middleware.RequireAuth(cfg.JWTSecret))
	v1.POST("/activities/:id/impact", actH.PublishImpact, middleware.RequireAuth(cfg.JWTSecret))

	// Proposals (CIVORA Voice)
	v1.GET("/proposals", propH.List)
	v1.GET("/proposals/:id", propH.Get)
	v1.POST("/proposals", propH.Create, middleware.RequireAuth(cfg.JWTSecret))
	v1.POST("/proposals/:id/vote", propH.ToggleVote, middleware.RequireAuth(cfg.JWTSecret))
	v1.POST("/proposals/:id/comments", propH.AddComment, middleware.RequireAuth(cfg.JWTSecret))
	v1.PATCH("/proposals/:id/status", propH.UpdateStatus, middleware.RequireAuth(cfg.JWTSecret))

	// Public Services (CIVORA Service)
	v1.GET("/services", svcH.List)
	v1.GET("/services/:id", svcH.Get)
	v1.POST("/services", svcH.Create, middleware.RequireAuth(cfg.JWTSecret))

	// Transparency & Insight
	v1.GET("/transparency/feed", transH.Feed)
	v1.GET("/analytics/overview", analyticsH.Overview)
	v1.GET("/analytics/export.csv", analyticsH.ExportCSV)

	// Admin Governance
	adminGroup := v1.Group("/admin", middleware.RequireAuth(cfg.JWTSecret), middleware.RequireAdmin())
	adminGroup.GET("/users", adminH.ListUsers)
	adminGroup.PATCH("/users/:id", adminH.UpdateUser)
	adminGroup.GET("/categories", adminH.ListCategories)
	adminGroup.POST("/categories", adminH.CreateCategory)
	adminGroup.PATCH("/categories/:id", adminH.UpdateCategory)
	adminGroup.GET("/audit-logs", adminH.ListAuditLogs)

	// Uploads
	v1.POST("/uploads", uploadH.Upload, middleware.RequireAuth(cfg.JWTSecret))

	return e
}
