package admin

import (
	"fmt"
	"net/http"
	"regexp"
	"strings"
	"time"

	"civora/api/internal/domain"
	"civora/api/internal/platform/middleware"
	"civora/api/internal/platform/response"

	"github.com/google/uuid"
	"github.com/labstack/echo/v4"
	"gorm.io/gorm"
)

type Handler struct {
	db *gorm.DB
}

func NewHandler(db *gorm.DB) *Handler {
	return &Handler{db: db}
}

var slugRe = regexp.MustCompile(`[^a-z0-9]+`)

func (h *Handler) ListUsers(c echo.Context) error {
	var users []domain.User
	h.db.Order("created_at desc").Find(&users)

	type userRow struct {
		domain.User
		ReportsCount   int64 `json:"reports_count"`
		VolunteerCount int64 `json:"volunteer_count"`
	}
	rows := make([]userRow, len(users))
	for i, u := range users {
		var rc, vc int64
		h.db.Model(&domain.Report{}).Where("reporter_id = ?", u.ID).Count(&rc)
		h.db.Model(&domain.ActivityRegistration{}).Where("user_id = ? AND status != ?", u.ID, "cancelled").Count(&vc)
		rows[i] = userRow{
			User:           u,
			ReportsCount:   rc,
			VolunteerCount: vc,
		}
	}
	return response.OK(c, rows)
}

func (h *Handler) UpdateUser(c echo.Context) error {
	claims := middleware.GetClaims(c)
	targetID := c.Param("id")

	var req struct {
		IsActive   *bool   `json:"is_active"`
		SystemRole *string `json:"system_role"`
	}
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	if targetID == claims.UserID {
		if req.IsActive != nil && !*req.IsActive {
			return response.Err(c, http.StatusBadRequest, "SELF_ACTION_FORBIDDEN", "Tidak dapat menonaktifkan akun sendiri")
		}
		if req.SystemRole != nil && *req.SystemRole != "admin" {
			return response.Err(c, http.StatusBadRequest, "SELF_ACTION_FORBIDDEN", "Tidak dapat menurunkan role admin akun sendiri")
		}
	}

	var u domain.User
	if err := h.db.Where("id = ?", targetID).First(&u).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Pengguna tidak ditemukan")
	}

	now := time.Now().UTC()
	updates := map[string]any{"updated_at": now}
	if req.IsActive != nil {
		updates["is_active"] = *req.IsActive
	}
	if req.SystemRole != nil {
		if *req.SystemRole != "citizen" && *req.SystemRole != "admin" {
			return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Role harus citizen atau admin")
		}
		updates["system_role"] = *req.SystemRole
	}

	err := h.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Model(&u).Updates(updates).Error; err != nil {
			return err
		}
		return tx.Create(&domain.AuditLog{
			ID:           uuid.NewString(),
			ActorUserID:  claims.UserID,
			Action:       "user.updated",
			EntityType:   "user",
			EntityID:     u.ID,
			MetadataJSON: fmt.Sprintf(`{"email":"%s"}`, u.Email),
			CreatedAt:    now,
		}).Error
	})
	if err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal memperbarui pengguna")
	}

	h.db.First(&u, "id = ?", targetID)
	return response.OK(c, u)
}

func (h *Handler) ListCategories(c echo.Context) error {
	var cats []domain.Category
	h.db.Order("scope asc, name asc").Find(&cats)
	return response.OK(c, cats)
}

func (h *Handler) CreateCategory(c echo.Context) error {
	claims := middleware.GetClaims(c)
	var req struct {
		Name  string `json:"name"`
		Scope string `json:"scope"`
		Icon  string `json:"icon"`
	}
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	req.Name = strings.TrimSpace(req.Name)
	if len(req.Name) < 2 {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Nama kategori wajib diisi")
	}
	if req.Scope != "report" && req.Scope != "proposal" && req.Scope != "activity" && req.Scope != "service" {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Scope kategori tidak valid")
	}

	slug := strings.Trim(slugRe.ReplaceAllString(strings.ToLower(req.Name), "-"), "-") + "-" + uuid.NewString()[:4]
	cat := domain.Category{
		ID:       uuid.NewString(),
		Name:     req.Name,
		Slug:     slug,
		Scope:    req.Scope,
		Icon:     strings.TrimSpace(req.Icon),
		IsActive: true,
	}
	if err := h.db.Create(&cat).Error; err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal membuat kategori")
	}
	_ = h.db.Create(&domain.AuditLog{
		ID:           uuid.NewString(),
		ActorUserID:  claims.UserID,
		Action:       "category.created",
		EntityType:   "category",
		EntityID:     cat.ID,
		MetadataJSON: fmt.Sprintf(`{"name":"%s","scope":"%s"}`, cat.Name, cat.Scope),
		CreatedAt:    time.Now().UTC(),
	}).Error

	return response.Created(c, cat)
}

func (h *Handler) UpdateCategory(c echo.Context) error {
	claims := middleware.GetClaims(c)
	id := c.Param("id")
	var req struct {
		Name     *string `json:"name"`
		IsActive *bool   `json:"is_active"`
	}
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}

	var cat domain.Category
	if err := h.db.Where("id = ?", id).First(&cat).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Kategori tidak ditemukan")
	}

	updates := map[string]any{}
	if req.Name != nil && strings.TrimSpace(*req.Name) != "" {
		updates["name"] = strings.TrimSpace(*req.Name)
	}
	if req.IsActive != nil {
		updates["is_active"] = *req.IsActive
	}
	if len(updates) > 0 {
		h.db.Model(&cat).Updates(updates)
	}
	_ = h.db.Create(&domain.AuditLog{
		ID:           uuid.NewString(),
		ActorUserID:  claims.UserID,
		Action:       "category.updated",
		EntityType:   "category",
		EntityID:     cat.ID,
		MetadataJSON: "{}",
		CreatedAt:    time.Now().UTC(),
	}).Error

	h.db.First(&cat, "id = ?", id)
	return response.OK(c, cat)
}

func (h *Handler) ListAuditLogs(c echo.Context) error {
	var logs []domain.AuditLog
	h.db.Order("created_at desc").Limit(50).Find(&logs)

	type logRow struct {
		domain.AuditLog
		ActorName  string `json:"actor_name"`
		ActorEmail string `json:"actor_email"`
	}
	out := make([]logRow, len(logs))
	userCache := map[string]domain.User{}
	for i, l := range logs {
		u, ok := userCache[l.ActorUserID]
		if !ok {
			if err := h.db.Where("id = ?", l.ActorUserID).First(&u).Error; err == nil {
				userCache[l.ActorUserID] = u
			}
		}
		out[i] = logRow{
			AuditLog:   l,
			ActorName:  u.FullName,
			ActorEmail: u.Email,
		}
	}
	return response.OK(c, out)
}
