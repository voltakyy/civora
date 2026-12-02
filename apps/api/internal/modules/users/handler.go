package users

import (
	"net/http"
	"strings"
	"time"

	"civora/api/internal/domain"
	"civora/api/internal/platform/middleware"
	"civora/api/internal/platform/response"

	"github.com/labstack/echo/v4"
	"gorm.io/gorm"
)

type Handler struct {
	db *gorm.DB
}

func NewHandler(db *gorm.DB) *Handler {
	return &Handler{db: db}
}

type updateProfileReq struct {
	FullName string `json:"full_name"`
	Phone    string `json:"phone"`
	Bio      string `json:"bio"`
}

func (h *Handler) UpdateProfile(c echo.Context) error {
	claims := middleware.GetClaims(c)
	var req updateProfileReq
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	updates := map[string]any{
		"updated_at": time.Now().UTC(),
	}
	if name := strings.TrimSpace(req.FullName); name != "" {
		updates["full_name"] = name
	}
	updates["phone"] = strings.TrimSpace(req.Phone)
	updates["bio"] = strings.TrimSpace(req.Bio)

	if err := h.db.Model(&domain.User{}).Where("id = ?", claims.UserID).Updates(updates).Error; err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal memperbarui profil")
	}
	var user domain.User
	h.db.Where("id = ?", claims.UserID).First(&user)
	return response.OK(c, user)
}

func (h *Handler) ListNotifications(c echo.Context) error {
	claims := middleware.GetClaims(c)
	var items []domain.Notification
	h.db.Where("user_id = ?", claims.UserID).Order("created_at desc").Limit(50).Find(&items)
	return response.OK(c, items)
}

func (h *Handler) MarkNotificationRead(c echo.Context) error {
	claims := middleware.GetClaims(c)
	id := c.Param("id")
	now := time.Now().UTC()
	if id == "all" {
		h.db.Model(&domain.Notification{}).Where("user_id = ? AND read_at IS NULL", claims.UserID).Update("read_at", &now)
		return response.OK(c, map[string]bool{"ok": true})
	}
	res := h.db.Model(&domain.Notification{}).Where("id = ? AND user_id = ?", id, claims.UserID).Update("read_at", &now)
	if res.RowsAffected == 0 {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Notifikasi tidak ditemukan")
	}
	return response.OK(c, map[string]bool{"ok": true})
}

func (h *Handler) ContributionSummary(c echo.Context) error {
	claims := middleware.GetClaims(c)
	var user domain.User
	if err := h.db.Where("id = ?", claims.UserID).First(&user).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Pengguna tidak ditemukan")
	}

	var reportsCount, resolvedReportsCount, proposalsCount, attendedCount int64
	h.db.Model(&domain.Report{}).Where("reporter_id = ?", user.ID).Count(&reportsCount)
	h.db.Model(&domain.Report{}).Where("reporter_id = ? AND status = ?", user.ID, "resolved").Count(&resolvedReportsCount)
	h.db.Model(&domain.Proposal{}).Where("author_id = ?", user.ID).Count(&proposalsCount)
	h.db.Model(&domain.ActivityRegistration{}).Where("user_id = ? AND status = ?", user.ID, "attended").Count(&attendedCount)

	var regs []domain.ActivityRegistration
	h.db.Where("user_id = ? AND status != ?", user.ID, "cancelled").Order("registered_at desc").Find(&regs)

	type joinedItem struct {
		Registration domain.ActivityRegistration `json:"registration"`
		Activity     domain.Activity             `json:"activity"`
	}
	activitiesJoined := make([]joinedItem, 0, len(regs))
	for _, r := range regs {
		var act domain.Activity
		if err := h.db.Preload("Organization").Preload("Region").Where("id = ?", r.ActivityID).First(&act).Error; err == nil {
			activitiesJoined = append(activitiesJoined, joinedItem{
				Registration: r,
				Activity:     act,
			})
		}
	}

	return response.OK(c, map[string]any{
		"user":                   user,
		"reports_count":          reportsCount,
		"resolved_reports_count": resolvedReportsCount,
		"proposals_count":        proposalsCount,
		"attended_count":         attendedCount,
		"activities_joined":      activitiesJoined,
	})
}
