package reports

import (
	"fmt"
	"net/http"
	"strconv"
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

type ReportListItem struct {
	domain.Report
	Media          []domain.ReportMedia `json:"media"`
	ReporterName   string               `json:"reporter_name"`
	UserSupported  bool                 `json:"user_supported"`
	LinkedActivity *domain.Activity     `json:"linked_activity,omitempty"`
}

func maskReporterName(r *domain.Report) string {
	if r.IsAnonymous {
		return "Warga (Anonim)"
	}
	if r.Reporter != nil && r.Reporter.FullName != "" {
		return r.Reporter.FullName
	}
	return "Warga"
}

func (h *Handler) List(c echo.Context) error {
	page, _ := strconv.Atoi(c.QueryParam("page"))
	if page < 1 {
		page = 1
	}
	limit, _ := strconv.Atoi(c.QueryParam("limit"))
	if limit < 1 || limit > 100 {
		limit = 20
	}

	q := h.db.Model(&domain.Report{})
	if status := c.QueryParam("status"); status != "" {
		q = q.Where("status = ?", status)
	}
	if catID := c.QueryParam("category_id"); catID != "" {
		q = q.Where("category_id = ?", catID)
	}
	if regID := c.QueryParam("region_id"); regID != "" {
		q = q.Where("region_id = ?", regID)
	}
	if urgency := c.QueryParam("urgency"); urgency != "" {
		q = q.Where("urgency = ?", urgency)
	}
	if act := c.QueryParam("actionability"); act != "" {
		q = q.Where("actionability = ?", act)
	}
	if c.QueryParam("mine") == "true" {
		claims := middleware.GetClaims(c)
		if claims == nil {
			return response.Err(c, http.StatusUnauthorized, "UNAUTHORIZED", "Autentikasi diperlukan")
		}
		q = q.Where("reporter_id = ?", claims.UserID)
	}
	if search := strings.TrimSpace(c.QueryParam("q")); search != "" {
		like := "%" + strings.ToLower(search) + "%"
		q = q.Where("LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(tracking_code) LIKE ? OR LOWER(address_text) LIKE ?", like, like, like, like)
	}

	var total int64
	q.Count(&total)

	var reports []domain.Report
	q.Preload("Reporter").Preload("Category").Preload("Region").Preload("AssignedOrg").
		Order("created_at desc").
		Offset((page - 1) * limit).
		Limit(limit).
		Find(&reports)

	claims := middleware.GetClaims(c)
	supportedMap := map[string]bool{}
	if claims != nil && len(reports) > 0 {
		ids := make([]string, len(reports))
		for i, r := range reports {
			ids[i] = r.ID
		}
		var sups []domain.ReportSupport
		h.db.Where("user_id = ? AND report_id IN ?", claims.UserID, ids).Find(&sups)
		for _, s := range sups {
			supportedMap[s.ReportID] = true
		}
	}

	items := make([]ReportListItem, len(reports))
	for i := range reports {
		var media []domain.ReportMedia
		h.db.Where("report_id = ?", reports[i].ID).Order("created_at asc").Find(&media)

		var act domain.Activity
		var linkedAct *domain.Activity
		if err := h.db.Preload("Organization").Where("linked_report_id = ?", reports[i].ID).Order("created_at desc").First(&act).Error; err == nil {
			linkedAct = &act
		}

		// Strip sensitive reporter fields on anonymous reports
		if reports[i].IsAnonymous {
			reports[i].Reporter = nil
		}
		items[i] = ReportListItem{
			Report:         reports[i],
			Media:          media,
			ReporterName:   maskReporterName(&reports[i]),
			UserSupported:  supportedMap[reports[i].ID],
			LinkedActivity: linkedAct,
		}
	}

	return response.OKList(c, items, page, limit, total)
}

func (h *Handler) Get(c echo.Context) error {
	id := c.Param("id")
	var r domain.Report
	if err := h.db.Preload("Reporter").Preload("Category").Preload("Region").Preload("AssignedOrg").
		Where("id = ? OR tracking_code = ?", id, id).First(&r).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Laporan tidak ditemukan")
	}

	var media []domain.ReportMedia
	h.db.Where("report_id = ?", r.ID).Order("created_at asc").Find(&media)

	var logs []domain.ReportStatusLog
	h.db.Preload("ActorUser").Preload("ActorOrg").Where("report_id = ?", r.ID).Order("created_at asc").Find(&logs)

	var comments []domain.ReportComment
	h.db.Preload("User").Preload("Organization").Where("report_id = ?", r.ID).Order("created_at asc").Find(&comments)

	var activities []domain.Activity
	h.db.Preload("Organization").Where("linked_report_id = ?", r.ID).Order("created_at desc").Find(&activities)

	type actWithImpact struct {
		domain.Activity
		ImpactReport *domain.ActivityImpactReport `json:"impact_report,omitempty"`
	}
	actOut := make([]actWithImpact, len(activities))
	for i := range activities {
		var imp domain.ActivityImpactReport
		var impPtr *domain.ActivityImpactReport
		if err := h.db.Where("activity_id = ?", activities[i].ID).First(&imp).Error; err == nil {
			impPtr = &imp
		}
		actOut[i] = actWithImpact{Activity: activities[i], ImpactReport: impPtr}
	}

	userSupported := false
	if claims := middleware.GetClaims(c); claims != nil {
		var cnt int64
		h.db.Model(&domain.ReportSupport{}).Where("report_id = ? AND user_id = ?", r.ID, claims.UserID).Count(&cnt)
		userSupported = cnt > 0
	}

	reporterName := maskReporterName(&r)
	if r.IsAnonymous {
		r.Reporter = nil
	}

	return response.OK(c, map[string]any{
		"report":           r,
		"reporter_name":    reporterName,
		"media":            media,
		"status_logs":      logs,
		"comments":         comments,
		"linked_activities": actOut,
		"user_supported":   userSupported,
		"allowed_next":     AllowedNextStatuses(r.Status),
	})
}

func (h *Handler) CheckDuplicates(c echo.Context) error {
	lat, err1 := strconv.ParseFloat(c.QueryParam("lat"), 64)
	lng, err2 := strconv.ParseFloat(c.QueryParam("lng"), 64)
	catID := c.QueryParam("category_id")
	if err1 != nil || err2 != nil {
		return response.OK(c, []any{})
	}

	var candidates []domain.Report
	q := h.db.Preload("Category").Preload("Region").Where("status NOT IN ?", []string{"resolved", "rejected"})
	if catID != "" {
		q = q.Where("category_id = ?", catID)
	}
	q.Order("created_at desc").Limit(100).Find(&candidates)

	type dupMatch struct {
		ID             string  `json:"id"`
		TrackingCode   string  `json:"tracking_code"`
		Title          string  `json:"title"`
		Status         string  `json:"status"`
		AddressText    string  `json:"address_text"`
		DistanceMeters int     `json:"distance_meters"`
		SupportCount   int     `json:"support_count"`
	}
	matches := make([]dupMatch, 0)
	for _, rep := range candidates {
		dist := HaversineMeters(lat, lng, rep.Latitude, rep.Longitude)
		if dist <= 400 {
			matches = append(matches, dupMatch{
				ID:             rep.ID,
				TrackingCode:   rep.TrackingCode,
				Title:          rep.Title,
				Status:         rep.Status,
				AddressText:    rep.AddressText,
				DistanceMeters: int(dist),
				SupportCount:   rep.SupportCount,
			})
			if len(matches) >= 3 {
				break
			}
		}
	}
	return response.OK(c, matches)
}

type createReportReq struct {
	CategoryID  string   `json:"category_id"`
	RegionID    string   `json:"region_id"`
	Title       string   `json:"title"`
	Description string   `json:"description"`
	Urgency     string   `json:"urgency"`
	Latitude    float64  `json:"latitude"`
	Longitude   float64  `json:"longitude"`
	AddressText string   `json:"address_text"`
	IsAnonymous bool     `json:"is_anonymous"`
	MediaURLs   []string `json:"media_urls"`
}

func (h *Handler) Create(c echo.Context) error {
	claims := middleware.GetClaims(c)
	var req createReportReq
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	req.Title = strings.TrimSpace(req.Title)
	req.Description = strings.TrimSpace(req.Description)
	req.AddressText = strings.TrimSpace(req.AddressText)
	if len(req.Title) < 5 || len(req.Description) < 10 {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Judul minimal 5 karakter dan deskripsi minimal 10 karakter")
	}
	if req.CategoryID == "" || req.RegionID == "" || req.AddressText == "" {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Kategori, wilayah, dan alamat wajib diisi")
	}
	if req.Urgency == "" {
		req.Urgency = "medium"
	}
	if req.Urgency != "low" && req.Urgency != "medium" && req.Urgency != "high" && req.Urgency != "critical" {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Urgensi tidak valid")
	}

	now := time.Now().UTC()
	var count int64
	h.db.Model(&domain.Report{}).Count(&count)
	tracking := fmt.Sprintf("CVR-2027-%04d", count+1)

	rep := domain.Report{
		ID:            uuid.NewString(),
		TrackingCode:  tracking,
		ReporterID:    claims.UserID,
		CategoryID:    req.CategoryID,
		RegionID:      req.RegionID,
		Title:         req.Title,
		Description:   req.Description,
		Urgency:       req.Urgency,
		Status:        "submitted",
		Actionability: "unclassified",
		Latitude:      req.Latitude,
		Longitude:     req.Longitude,
		AddressText:   req.AddressText,
		IsAnonymous:   req.IsAnonymous,
		IsSimulated:   false,
		SupportCount:  1,
		CreatedAt:     now,
		UpdatedAt:     now,
	}

	err := h.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&rep).Error; err != nil {
			return err
		}
		if err := tx.Create(&domain.ReportSupport{
			ReportID:  rep.ID,
			UserID:    claims.UserID,
			CreatedAt: now,
		}).Error; err != nil {
			return err
		}
		for i, url := range req.MediaURLs {
			if i >= 4 {
				break
			}
			url = strings.TrimSpace(url)
			if url == "" {
				continue
			}
			if err := tx.Create(&domain.ReportMedia{
				ID:         uuid.NewString(),
				ReportID:   rep.ID,
				FileURL:    url,
				Stage:      "initial",
				Caption:    "Dokumentasi awal pelapor",
				UploadedBy: claims.UserID,
				CreatedAt:  now,
			}).Error; err != nil {
				return err
			}
		}
		return tx.Create(&domain.ReportStatusLog{
			ID:          uuid.NewString(),
			ReportID:    rep.ID,
			FromStatus:  "",
			ToStatus:    "submitted",
			ActorUserID: claims.UserID,
			Note:        "Laporan dikirimkan oleh warga dan menunggu peninjauan awal.",
			CreatedAt:   now,
		}).Error
	})
	if err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal menyimpan laporan")
	}

	h.db.Preload("Category").Preload("Region").First(&rep, "id = ?", rep.ID)
	return response.Created(c, rep)
}

type updateStatusReq struct {
	ToStatus      string  `json:"to_status"`
	Actionability string  `json:"actionability"`
	AssignedOrgID *string `json:"assigned_org_id"`
	ActorOrgID    *string `json:"actor_org_id"`
	Note          string  `json:"note"`
	EvidenceURL   string  `json:"evidence_url"`
}

func (h *Handler) UpdateStatus(c echo.Context) error {
	claims := middleware.GetClaims(c)
	id := c.Param("id")

	var req updateStatusReq
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	req.Note = strings.TrimSpace(req.Note)
	if len(req.Note) < 4 {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Catatan perubahan status wajib diisi minimal 4 karakter")
	}

	var rep domain.Report
	if err := h.db.Where("id = ?", id).First(&rep).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Laporan tidak ditemukan")
	}

	// Authorization: admin OR member of a verified authority organization
	var verifiedOrgID *string
	if claims.SystemRole != "admin" {
		if req.ActorOrgID == nil || *req.ActorOrgID == "" {
			// Check if user is a member of any verified authority org
			var memberships []domain.OrganizationMember
			h.db.Preload("Organization").Where("user_id = ?", claims.UserID).Find(&memberships)
			for _, m := range memberships {
				if m.Organization != nil && m.Organization.Type == "authority" && m.Organization.VerificationStatus == "verified" {
					oid := m.OrganizationID
					verifiedOrgID = &oid
					break
				}
			}
			if verifiedOrgID == nil {
				return response.Err(c, http.StatusForbidden, "FORBIDDEN", "Hanya admin atau mitra instansi terverifikasi yang dapat mengubah status laporan")
			}
		} else {
			_, org, err := middleware.GetVerifiedUserOrg(h.db, claims.UserID, *req.ActorOrgID)
			if err != nil || org.VerificationStatus != "verified" || org.Type != "authority" {
				return response.Err(c, http.StatusForbidden, "FORBIDDEN", "Organisasi Anda tidak memiliki kewenangan verifikasi instansi")
			}
			verifiedOrgID = &org.ID
		}
	} else if req.ActorOrgID != nil && *req.ActorOrgID != "" {
		verifiedOrgID = req.ActorOrgID
	}

	if !ValidateTransition(rep.Status, req.ToStatus) {
		return response.Err(c, http.StatusBadRequest, "INVALID_TRANSITION", fmt.Sprintf("Transisi status dari '%s' ke '%s' tidak diizinkan", rep.Status, req.ToStatus))
	}

	// Guardrail: forwarding to authority requires a verified authority organization
	if req.ToStatus == "forwarded_to_authority" {
		if req.AssignedOrgID == nil || *req.AssignedOrgID == "" {
			return response.Err(c, http.StatusBadRequest, "AUTHORITY_REQUIRED", "Penerusan ke instansi membutuhkan organisasi mitra berstatus terverifikasi")
		}
		var targetOrg domain.Organization
		if err := h.db.Where("id = ? AND type = ? AND verification_status = ?", *req.AssignedOrgID, "authority", "verified").First(&targetOrg).Error; err != nil {
			return response.Err(c, http.StatusBadRequest, "INVALID_AUTHORITY", "Instansi tujuan harus berstatus verified")
		}
	}

	now := time.Now().UTC()
	updates := map[string]any{
		"status":     req.ToStatus,
		"updated_at": now,
	}
	if req.Actionability != "" {
		if req.Actionability != "unclassified" && req.Actionability != "authority_only" && req.Actionability != "community_solvable" && req.Actionability != "hybrid" {
			return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Klasifikasi actionability tidak valid")
		}
		updates["actionability"] = req.Actionability
	}
	if req.AssignedOrgID != nil && *req.AssignedOrgID != "" {
		updates["assigned_org_id"] = *req.AssignedOrgID
	}
	if req.ToStatus == "verified" && rep.VerifiedAt == nil {
		updates["verified_at"] = &now
	}
	if req.ToStatus == "resolved" {
		updates["resolved_at"] = &now
	}

	fromStatus := rep.Status
	err := h.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Model(&rep).Updates(updates).Error; err != nil {
			return err
		}
		if err := tx.Create(&domain.ReportStatusLog{
			ID:          uuid.NewString(),
			ReportID:    rep.ID,
			FromStatus:  fromStatus,
			ToStatus:    req.ToStatus,
			ActorUserID: claims.UserID,
			ActorOrgID:  verifiedOrgID,
			Note:        req.Note,
			EvidenceURL: strings.TrimSpace(req.EvidenceURL),
			CreatedAt:   now,
		}).Error; err != nil {
			return err
		}
		if rep.ReporterID != claims.UserID {
			_ = tx.Create(&domain.Notification{
				ID:            uuid.NewString(),
				UserID:        rep.ReporterID,
				Type:          "report_status",
				Title:         fmt.Sprintf("Laporan %s diperbarui: %s", rep.TrackingCode, req.ToStatus),
				Body:          req.Note,
				ReferenceType: "report",
				ReferenceID:   rep.ID,
				CreatedAt:     now,
			}).Error
		}
		return tx.Create(&domain.AuditLog{
			ID:           uuid.NewString(),
			ActorUserID:  claims.UserID,
			Action:       "report.status_updated",
			EntityType:   "report",
			EntityID:     rep.ID,
			MetadataJSON: fmt.Sprintf(`{"from":"%s","to":"%s"}`, fromStatus, req.ToStatus),
			CreatedAt:    now,
		}).Error
	})
	if err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal memperbarui status laporan")
	}

	h.db.Preload("Category").Preload("Region").Preload("AssignedOrg").First(&rep, "id = ?", rep.ID)
	return response.OK(c, rep)
}

func (h *Handler) ToggleSupport(c echo.Context) error {
	claims := middleware.GetClaims(c)
	id := c.Param("id")

	var rep domain.Report
	if err := h.db.Where("id = ?", id).First(&rep).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Laporan tidak ditemukan")
	}

	var supported bool
	err := h.db.Transaction(func(tx *gorm.DB) error {
		var existing domain.ReportSupport
		err := tx.Where("report_id = ? AND user_id = ?", rep.ID, claims.UserID).First(&existing).Error
		if err == nil {
			if err := tx.Delete(&existing).Error; err != nil {
				return err
			}
			supported = false
		} else {
			if err := tx.Create(&domain.ReportSupport{
				ReportID:  rep.ID,
				UserID:    claims.UserID,
				CreatedAt: time.Now().UTC(),
			}).Error; err != nil {
				return err
			}
			supported = true
		}
		var count int64
		tx.Model(&domain.ReportSupport{}).Where("report_id = ?", rep.ID).Count(&count)
		rep.SupportCount = int(count)
		return tx.Model(&rep).Update("support_count", rep.SupportCount).Error
	})
	if err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal memperbarui dukungan")
	}

	return response.OK(c, map[string]any{
		"report_id":     rep.ID,
		"supported":     supported,
		"support_count": rep.SupportCount,
	})
}

type commentReq struct {
	Body           string  `json:"body"`
	OrganizationID *string `json:"organization_id"`
}

func (h *Handler) AddComment(c echo.Context) error {
	claims := middleware.GetClaims(c)
	id := c.Param("id")

	var req commentReq
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	req.Body = strings.TrimSpace(req.Body)
	if len(req.Body) < 2 {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Komentar tidak boleh kosong")
	}

	var rep domain.Report
	if err := h.db.Where("id = ?", id).First(&rep).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Laporan tidak ditemukan")
	}

	isOfficial := claims.SystemRole == "admin"
	var orgID *string
	if req.OrganizationID != nil && *req.OrganizationID != "" {
		if _, org, err := middleware.GetVerifiedUserOrg(h.db, claims.UserID, *req.OrganizationID); err == nil && org.VerificationStatus == "verified" {
			orgID = &org.ID
			isOfficial = true
		}
	}

	comment := domain.ReportComment{
		ID:             uuid.NewString(),
		ReportID:       rep.ID,
		UserID:         claims.UserID,
		OrganizationID: orgID,
		Body:           req.Body,
		IsOfficial:     isOfficial,
		CreatedAt:      time.Now().UTC(),
	}
	if err := h.db.Create(&comment).Error; err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal menambahkan komentar")
	}
	h.db.Preload("User").Preload("Organization").First(&comment, "id = ?", comment.ID)
	return response.Created(c, comment)
}

func (h *Handler) SuggestTriageHandler(c echo.Context) error {
	var req struct {
		Title       string `json:"title"`
		Description string `json:"description"`
	}
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	if len(strings.TrimSpace(req.Title)) < 3 && len(strings.TrimSpace(req.Description)) < 3 {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Masukkan judul atau deskripsi minimal 3 karakter")
	}
	suggestion := SuggestTriage(h.db, req.Title, req.Description)
	return response.OK(c, suggestion)
}
