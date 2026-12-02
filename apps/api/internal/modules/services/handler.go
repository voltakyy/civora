package services

import (
	"net/http"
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

func (h *Handler) List(c echo.Context) error {
	q := h.db.Preload("Category").Preload("Region")
	if catID := c.QueryParam("category_id"); catID != "" {
		q = q.Where("category_id = ?", catID)
	}
	if regID := c.QueryParam("region_id"); regID != "" {
		q = q.Where("region_id = ?", regID)
	}
	if search := strings.TrimSpace(c.QueryParam("q")); search != "" {
		like := "%" + strings.ToLower(search) + "%"
		q = q.Where("LOWER(name) LIKE ? OR LOWER(agency_name) LIKE ? OR LOWER(summary) LIKE ?", like, like, like)
	}
	var list []domain.PublicService
	q.Order("name asc").Find(&list)
	return response.OK(c, list)
}

func (h *Handler) Get(c echo.Context) error {
	id := c.Param("id")
	var s domain.PublicService
	if err := h.db.Preload("Category").Preload("Region").Where("id = ?", id).First(&s).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Layanan tidak ditemukan")
	}
	return response.OK(c, s)
}

type createServiceReq struct {
	CategoryID       string  `json:"category_id"`
	RegionID         string  `json:"region_id"`
	Name             string  `json:"name"`
	AgencyName       string  `json:"agency_name"`
	Summary          string  `json:"summary"`
	RequirementsJSON string  `json:"requirements_json"`
	ProceduresJSON   string  `json:"procedures_json"`
	OperatingHours   string  `json:"operating_hours"`
	AddressText      string  `json:"address_text"`
	Latitude         float64 `json:"latitude"`
	Longitude        float64 `json:"longitude"`
	OfficialContact  string  `json:"official_contact"`
	ExternalURL      string  `json:"external_url"`
	SourceName       string  `json:"source_name"`
	SourceURL        string  `json:"source_url"`
}

func (h *Handler) Create(c echo.Context) error {
	claims := middleware.GetClaims(c)
	if claims.SystemRole != "admin" {
		var cnt int64
		h.db.Table("organization_members").
			Joins("JOIN organizations ON organizations.id = organization_members.organization_id").
			Where("organization_members.user_id = ? AND organizations.type = ? AND organizations.verification_status = ?", claims.UserID, "authority", "verified").
			Count(&cnt)
		if cnt == 0 {
			return response.Err(c, http.StatusForbidden, "FORBIDDEN", "Hanya admin atau instansi mitra terverifikasi yang dapat menambah layanan")
		}
	}

	var req createServiceReq
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	if strings.TrimSpace(req.Name) == "" || strings.TrimSpace(req.SourceName) == "" {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Nama layanan dan sumber verifikasi wajib diisi")
	}
	if req.RequirementsJSON == "" {
		req.RequirementsJSON = "[]"
	}
	if req.ProceduresJSON == "" {
		req.ProceduresJSON = "[]"
	}

	svc := domain.PublicService{
		ID:               uuid.NewString(),
		CategoryID:       req.CategoryID,
		RegionID:         req.RegionID,
		Name:             strings.TrimSpace(req.Name),
		AgencyName:       strings.TrimSpace(req.AgencyName),
		Summary:          strings.TrimSpace(req.Summary),
		RequirementsJSON: req.RequirementsJSON,
		ProceduresJSON:   req.ProceduresJSON,
		OperatingHours:   strings.TrimSpace(req.OperatingHours),
		AddressText:      strings.TrimSpace(req.AddressText),
		Latitude:         req.Latitude,
		Longitude:        req.Longitude,
		OfficialContact:  strings.TrimSpace(req.OfficialContact),
		ExternalURL:      strings.TrimSpace(req.ExternalURL),
		SourceName:       strings.TrimSpace(req.SourceName),
		SourceURL:        strings.TrimSpace(req.SourceURL),
		ValidationStatus: "verified",
		LastVerifiedAt:   time.Now().UTC(),
		IsSimulated:      false,
	}
	if err := h.db.Create(&svc).Error; err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal menyimpan layanan publik")
	}
	h.db.Preload("Category").Preload("Region").First(&svc, "id = ?", svc.ID)
	return response.Created(c, svc)
}
