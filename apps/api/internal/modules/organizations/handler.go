package organizations

import (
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

var nonSlugRe = regexp.MustCompile(`[^a-z0-9]+`)

func slugify(s string) string {
	s = strings.ToLower(strings.TrimSpace(s))
	s = nonSlugRe.ReplaceAllString(s, "-")
	return strings.Trim(s, "-")
}

func (h *Handler) List(c echo.Context) error {
	q := h.db.Preload("Region")
	if t := c.QueryParam("type"); t != "" {
		q = q.Where("type = ?", t)
	}
	if st := c.QueryParam("verification_status"); st != "" {
		q = q.Where("verification_status = ?", st)
	}
	if search := strings.TrimSpace(c.QueryParam("q")); search != "" {
		like := "%" + strings.ToLower(search) + "%"
		q = q.Where("LOWER(name) LIKE ? OR LOWER(description) LIKE ?", like, like)
	}
	var orgs []domain.Organization
	q.Order("verification_status desc, created_at desc").Find(&orgs)
	return response.OK(c, orgs)
}

func (h *Handler) Get(c echo.Context) error {
	id := c.Param("id")
	var org domain.Organization
	if err := h.db.Preload("Region").Where("id = ? OR slug = ?", id, id).First(&org).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Organisasi tidak ditemukan")
	}
	var activityCount int64
	h.db.Model(&domain.Activity{}).Where("organization_id = ?", org.ID).Count(&activityCount)
	return response.OK(c, map[string]any{
		"organization":   org,
		"activity_count": activityCount,
	})
}

type createOrgReq struct {
	Name         string  `json:"name"`
	Type         string  `json:"type"`
	Description  string  `json:"description"`
	RegionID     *string `json:"region_id"`
	ContactEmail string  `json:"contact_email"`
	WebsiteURL   string  `json:"website_url"`
}

func (h *Handler) Create(c echo.Context) error {
	claims := middleware.GetClaims(c)
	var req createOrgReq
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	req.Name = strings.TrimSpace(req.Name)
	if len(req.Name) < 3 {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Nama organisasi minimal 3 karakter")
	}
	if req.Type != "community" && req.Type != "educational" && req.Type != "authority" {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Tipe organisasi harus community, educational, atau authority")
	}

	slug := slugify(req.Name) + "-" + uuid.NewString()[:6]
	now := time.Now().UTC()
	org := domain.Organization{
		ID:                 uuid.NewString(),
		Name:               req.Name,
		Slug:               slug,
		Type:               req.Type,
		Description:        strings.TrimSpace(req.Description),
		RegionID:           req.RegionID,
		VerificationStatus: "pending",
		ContactEmail:       strings.TrimSpace(req.ContactEmail),
		WebsiteURL:         strings.TrimSpace(req.WebsiteURL),
		IsSimulated:        false,
		CreatedAt:          now,
	}

	err := h.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&org).Error; err != nil {
			return err
		}
		member := domain.OrganizationMember{
			ID:             uuid.NewString(),
			OrganizationID: org.ID,
			UserID:         claims.UserID,
			MemberRole:     "owner",
			JoinedAt:       now,
		}
		if err := tx.Create(&member).Error; err != nil {
			return err
		}
		return tx.Create(&domain.AuditLog{
			ID:           uuid.NewString(),
			ActorUserID:  claims.UserID,
			Action:       "organization.created",
			EntityType:   "organization",
			EntityID:     org.ID,
			MetadataJSON: `{"status":"pending"}`,
			CreatedAt:    now,
		}).Error
	})
	if err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal mendaftarkan organisasi")
	}

	h.db.Preload("Region").First(&org, "id = ?", org.ID)
	return response.Created(c, org)
}

type verifyOrgReq struct {
	VerificationStatus string `json:"verification_status"` // verified | rejected
	VerificationNote   string `json:"verification_note"`
}

func (h *Handler) Verify(c echo.Context) error {
	claims := middleware.GetClaims(c)
	id := c.Param("id")
	var req verifyOrgReq
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	if req.VerificationStatus != "verified" && req.VerificationStatus != "rejected" {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Status verifikasi harus verified atau rejected")
	}

	var org domain.Organization
	if err := h.db.Where("id = ?", id).First(&org).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Organisasi tidak ditemukan")
	}

	now := time.Now().UTC()
	var verifiedAt *time.Time
	var verifiedBy *string
	if req.VerificationStatus == "verified" {
		verifiedAt = &now
		verifiedBy = &claims.UserID
	}

	err := h.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Model(&org).Updates(map[string]any{
			"verification_status": req.VerificationStatus,
			"verification_note":   strings.TrimSpace(req.VerificationNote),
			"verified_at":         verifiedAt,
			"verified_by":         verifiedBy,
		}).Error; err != nil {
			return err
		}

		// Notify organization members
		var members []domain.OrganizationMember
		tx.Where("organization_id = ?", org.ID).Find(&members)
		title := "Verifikasi Organisasi Disetujui"
		body := org.Name + " kini berstatus terverifikasi di ekosistem CIVORA."
		if req.VerificationStatus == "rejected" {
			title = "Verifikasi Organisasi Ditolak"
			body = org.Name + " memerlukan peninjauan ulang: " + req.VerificationNote
		}
		for _, m := range members {
			_ = tx.Create(&domain.Notification{
				ID:            uuid.NewString(),
				UserID:        m.UserID,
				Type:          "organization_verification",
				Title:         title,
				Body:          body,
				ReferenceType: "organization",
				ReferenceID:   org.ID,
				CreatedAt:     now,
			}).Error
		}

		return tx.Create(&domain.AuditLog{
			ID:           uuid.NewString(),
			ActorUserID:  claims.UserID,
			Action:       "organization." + req.VerificationStatus,
			EntityType:   "organization",
			EntityID:     org.ID,
			MetadataJSON: `{"note":` + `"` + strings.ReplaceAll(req.VerificationNote, `"`, `'`) + `"}`,
			CreatedAt:    now,
		}).Error
	})
	if err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal memperbarui verifikasi organisasi")
	}

	h.db.Preload("Region").First(&org, "id = ?", org.ID)
	return response.OK(c, org)
}
