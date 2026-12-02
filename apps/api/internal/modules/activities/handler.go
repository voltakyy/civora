package activities

import (
	"fmt"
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

// GetActionNetwork returns verified community_solvable/hybrid issues ready for collaborative action.
func (h *Handler) GetActionNetwork(c echo.Context) error {
	var reports []domain.Report
	h.db.Preload("Category").Preload("Region").Preload("AssignedOrg").
		Where("actionability IN ? AND status IN ?",
			[]string{"community_solvable", "hybrid"},
			[]string{"verified", "forwarded_to_authority", "in_progress"},
		).
		Order("support_count desc, created_at desc").
		Find(&reports)

	var verifiedCommunities []domain.Organization
	h.db.Preload("Region").
		Where("type IN ? AND verification_status = ?", []string{"community", "educational"}, "verified").
		Find(&verifiedCommunities)

	type item struct {
		Report              domain.Report         `json:"report"`
		Media               []domain.ReportMedia  `json:"media"`
		LinkedActivities    []domain.Activity     `json:"linked_activities"`
		SuggestedCommunities []domain.Organization `json:"suggested_communities"`
	}

	out := make([]item, len(reports))
	for i := range reports {
		var media []domain.ReportMedia
		h.db.Where("report_id = ?", reports[i].ID).Order("created_at asc").Find(&media)

		var acts []domain.Activity
		h.db.Preload("Organization").Where("linked_report_id = ?", reports[i].ID).Order("created_at desc").Find(&acts)

		suggested := make([]domain.Organization, 0)
		for _, org := range verifiedCommunities {
			if org.RegionID != nil && *org.RegionID == reports[i].RegionID {
				suggested = append(suggested, org)
			}
		}
		if len(suggested) == 0 && len(verifiedCommunities) > 0 {
			limit := len(verifiedCommunities)
			if limit > 2 {
				limit = 2
			}
			suggested = verifiedCommunities[:limit]
		}

		if reports[i].IsAnonymous {
			reports[i].Reporter = nil
		}
		out[i] = item{
			Report:               reports[i],
			Media:                media,
			LinkedActivities:     acts,
			SuggestedCommunities: suggested,
		}
	}

	return response.OK(c, out)
}

func (h *Handler) List(c echo.Context) error {
	q := h.db.Preload("Organization").Preload("Category").Preload("Region").Preload("LinkedReport")
	if status := c.QueryParam("status"); status != "" {
		q = q.Where("status = ?", status)
	}
	if orgID := c.QueryParam("organization_id"); orgID != "" {
		q = q.Where("organization_id = ?", orgID)
	}
	if regID := c.QueryParam("region_id"); regID != "" {
		q = q.Where("region_id = ?", regID)
	}
	if search := strings.TrimSpace(c.QueryParam("q")); search != "" {
		like := "%" + strings.ToLower(search) + "%"
		q = q.Where("LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(location_name) LIKE ?", like, like, like)
	}

	var acts []domain.Activity
	q.Order("start_at desc").Find(&acts)

	claims := middleware.GetClaims(c)
	myRegMap := map[string]string{}
	if claims != nil && len(acts) > 0 {
		ids := make([]string, len(acts))
		for i, a := range acts {
			ids[i] = a.ID
		}
		var regs []domain.ActivityRegistration
		h.db.Where("user_id = ? AND activity_id IN ? AND status != ?", claims.UserID, ids, "cancelled").Find(&regs)
		for _, r := range regs {
			myRegMap[r.ActivityID] = r.Status
		}
	}

	type activityDTO struct {
		domain.Activity
		ImpactReport       *domain.ActivityImpactReport `json:"impact_report,omitempty"`
		MyRegistrationStatus string                     `json:"my_registration_status,omitempty"`
	}
	out := make([]activityDTO, len(acts))
	for i := range acts {
		var imp domain.ActivityImpactReport
		var impPtr *domain.ActivityImpactReport
		if err := h.db.Where("activity_id = ?", acts[i].ID).First(&imp).Error; err == nil {
			impPtr = &imp
		}
		out[i] = activityDTO{
			Activity:             acts[i],
			ImpactReport:         impPtr,
			MyRegistrationStatus: myRegMap[acts[i].ID],
		}
	}
	return response.OK(c, out)
}

func (h *Handler) Get(c echo.Context) error {
	id := c.Param("id")
	var act domain.Activity
	if err := h.db.Preload("Organization").Preload("Category").Preload("Region").Preload("LinkedReport").
		Where("id = ?", id).First(&act).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Kegiatan tidak ditemukan")
	}

	var regs []domain.ActivityRegistration
	h.db.Preload("User").Where("activity_id = ? AND status != ?", act.ID, "cancelled").Order("registered_at asc").Find(&regs)

	var imp domain.ActivityImpactReport
	var impPtr *domain.ActivityImpactReport
	if err := h.db.Where("activity_id = ?", act.ID).First(&imp).Error; err == nil {
		impPtr = &imp
	}

	myStatus := ""
	if claims := middleware.GetClaims(c); claims != nil {
		for _, r := range regs {
			if r.UserID == claims.UserID {
				myStatus = r.Status
				break
			}
		}
	}

	return response.OK(c, map[string]any{
		"activity":               act,
		"registrations":          regs,
		"impact_report":          impPtr,
		"my_registration_status": myStatus,
	})
}

type createActivityReq struct {
	OrganizationID string  `json:"organization_id"`
	LinkedReportID *string `json:"linked_report_id"`
	CategoryID     string  `json:"category_id"`
	RegionID       string  `json:"region_id"`
	Title          string  `json:"title"`
	Description    string  `json:"description"`
	StartAt        string  `json:"start_at"`
	EndAt          string  `json:"end_at"`
	Latitude       float64 `json:"latitude"`
	Longitude      float64 `json:"longitude"`
	LocationName   string  `json:"location_name"`
	VolunteerQuota int     `json:"volunteer_quota"`
}

func (h *Handler) Create(c echo.Context) error {
	claims := middleware.GetClaims(c)
	var req createActivityReq
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}

	req.Title = strings.TrimSpace(req.Title)
	req.Description = strings.TrimSpace(req.Description)
	req.LocationName = strings.TrimSpace(req.LocationName)
	if len(req.Title) < 5 || len(req.Description) < 10 || req.LocationName == "" {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Judul, deskripsi, dan lokasi kegiatan wajib diisi")
	}
	if req.VolunteerQuota < 1 {
		req.VolunteerQuota = 20
	}

	// Verify caller belongs to a verified community or educational org (or admin)
	if claims.SystemRole != "admin" {
		_, org, err := middleware.GetVerifiedUserOrg(h.db, claims.UserID, req.OrganizationID)
		if err != nil {
			return response.Err(c, http.StatusForbidden, "FORBIDDEN", "Anda bukan pengurus organisasi tersebut")
		}
		if org.VerificationStatus != "verified" {
			return response.Err(c, http.StatusForbidden, "ORG_UNVERIFIED", "Organisasi harus berstatus terverifikasi sebelum membuat kegiatan")
		}
		if org.Type != "community" && org.Type != "educational" {
			return response.Err(c, http.StatusForbidden, "INVALID_ORG_TYPE", "Hanya komunitas atau institusi pendidikan yang dapat membuat kegiatan relawan")
		}
	}

	startAt, err := time.Parse(time.RFC3339, req.StartAt)
	if err != nil {
		startAt = time.Now().UTC().Add(48 * time.Hour)
	}
	endAt, err := time.Parse(time.RFC3339, req.EndAt)
	if err != nil || !endAt.After(startAt) {
		endAt = startAt.Add(3 * time.Hour)
	}

	now := time.Now().UTC()
	act := domain.Activity{
		ID:             uuid.NewString(),
		OrganizationID: req.OrganizationID,
		LinkedReportID: req.LinkedReportID,
		CategoryID:     req.CategoryID,
		RegionID:       req.RegionID,
		Title:          req.Title,
		Description:    req.Description,
		StartAt:        startAt,
		EndAt:          endAt,
		Latitude:       req.Latitude,
		Longitude:      req.Longitude,
		LocationName:   req.LocationName,
		VolunteerQuota: req.VolunteerQuota,
		Status:         "open",
		IsSimulated:    false,
		CreatedAt:      now,
	}

	err = h.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&act).Error; err != nil {
			return err
		}

		if req.LinkedReportID != nil && *req.LinkedReportID != "" {
			var rep domain.Report
			if err := tx.Where("id = ?", *req.LinkedReportID).First(&rep).Error; err != nil {
				return fmt.Errorf("linked report not found")
			}
			var org domain.Organization
			tx.Where("id = ?", req.OrganizationID).First(&org)

			fromStatus := rep.Status
			toStatus := rep.Status
			if rep.Status == "verified" || rep.Status == "forwarded_to_authority" {
				toStatus = "in_progress"
				if err := tx.Model(&rep).Updates(map[string]any{
					"status":     "in_progress",
					"updated_at": now,
				}).Error; err != nil {
					return err
				}
			}

			if err := tx.Create(&domain.ReportStatusLog{
				ID:          uuid.NewString(),
				ReportID:    rep.ID,
				FromStatus:  fromStatus,
				ToStatus:    toStatus,
				ActorUserID: claims.UserID,
				ActorOrgID:  &req.OrganizationID,
				Note:        fmt.Sprintf("CIVORA Action Network: %s menginisiasi aksi kolaboratif '%s'.", org.Name, act.Title),
				CreatedAt:   now,
			}).Error; err != nil {
				return err
			}

			if rep.ReporterID != claims.UserID {
				_ = tx.Create(&domain.Notification{
					ID:            uuid.NewString(),
					UserID:        rep.ReporterID,
					Type:          "action_network",
					Title:         fmt.Sprintf("Aksi komunitas dibuat untuk %s", rep.TrackingCode),
					Body:          fmt.Sprintf("%s membuka kegiatan '%s' untuk menindaklanjuti laporan Anda.", org.Name, act.Title),
					ReferenceType: "report",
					ReferenceID:   rep.ID,
					CreatedAt:     now,
				}).Error
			}
		}
		return nil
	})
	if err != nil {
		return response.Err(c, http.StatusBadRequest, "CREATE_ACTIVITY_FAILED", err.Error())
	}

	h.db.Preload("Organization").Preload("Category").Preload("Region").Preload("LinkedReport").First(&act, "id = ?", act.ID)
	return response.Created(c, act)
}

func (h *Handler) RegisterVolunteer(c echo.Context) error {
	claims := middleware.GetClaims(c)
	id := c.Param("id")

	var body struct {
		Note string `json:"note"`
	}
	_ = c.Bind(&body)

	var reg domain.ActivityRegistration
	err := h.db.Transaction(func(tx *gorm.DB) error {
		var act domain.Activity
		if err := tx.Where("id = ?", id).First(&act).Error; err != nil {
			return echo.NewHTTPError(http.StatusNotFound, "Kegiatan tidak ditemukan")
		}
		if act.Status != "open" && act.Status != "ongoing" {
			return echo.NewHTTPError(http.StatusBadRequest, "Pendaftaran relawan untuk kegiatan ini telah ditutup")
		}

		var existing domain.ActivityRegistration
		if err := tx.Where("activity_id = ? AND user_id = ?", act.ID, claims.UserID).First(&existing).Error; err == nil {
			if existing.Status != "cancelled" {
				return echo.NewHTTPError(http.StatusConflict, "Anda sudah terdaftar sebagai relawan pada kegiatan ini")
			}
			// Re-activate cancelled registration if quota available
			if act.RegisteredCount >= act.VolunteerQuota {
				return echo.NewHTTPError(http.StatusConflict, "Kuota relawan sudah penuh")
			}
			now := time.Now().UTC()
			if err := tx.Model(&existing).Updates(map[string]any{
				"status":        "registered",
				"note":          strings.TrimSpace(body.Note),
				"registered_at": now,
			}).Error; err != nil {
				return err
			}
			reg = existing
			reg.Status = "registered"
		} else {
			if act.RegisteredCount >= act.VolunteerQuota {
				return echo.NewHTTPError(http.StatusConflict, "Kuota relawan sudah penuh")
			}
			reg = domain.ActivityRegistration{
				ID:           uuid.NewString(),
				ActivityID:   act.ID,
				UserID:       claims.UserID,
				Status:       "registered",
				Note:         strings.TrimSpace(body.Note),
				RegisteredAt: time.Now().UTC(),
			}
			if err := tx.Create(&reg).Error; err != nil {
				return err
			}
		}

		var count int64
		tx.Model(&domain.ActivityRegistration{}).Where("activity_id = ? AND status != ?", act.ID, "cancelled").Count(&count)
		return tx.Model(&act).Update("registered_count", int(count)).Error
	})
	if err != nil {
		if he, ok := err.(*echo.HTTPError); ok {
			return response.Err(c, he.Code, "REGISTRATION_ERROR", fmt.Sprint(he.Message))
		}
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal mendaftar sebagai relawan")
	}

	return response.Created(c, reg)
}

func (h *Handler) CancelVolunteer(c echo.Context) error {
	claims := middleware.GetClaims(c)
	id := c.Param("id")

	err := h.db.Transaction(func(tx *gorm.DB) error {
		var existing domain.ActivityRegistration
		if err := tx.Where("activity_id = ? AND user_id = ?", id, claims.UserID).First(&existing).Error; err != nil {
			return echo.NewHTTPError(http.StatusNotFound, "Pendaftaran tidak ditemukan")
		}
		if err := tx.Model(&existing).Update("status", "cancelled").Error; err != nil {
			return err
		}
		var count int64
		tx.Model(&domain.ActivityRegistration{}).Where("activity_id = ? AND status != ?", id, "cancelled").Count(&count)
		return tx.Model(&domain.Activity{}).Where("id = ?", id).Update("registered_count", int(count)).Error
	})
	if err != nil {
		if he, ok := err.(*echo.HTTPError); ok {
			return response.Err(c, he.Code, "CANCEL_ERROR", fmt.Sprint(he.Message))
		}
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal membatalkan pendaftaran")
	}
	return response.OK(c, map[string]bool{"cancelled": true})
}

func (h *Handler) UpdateAttendance(c echo.Context) error {
	claims := middleware.GetClaims(c)
	actID := c.Param("id")
	regID := c.Param("regId")

	var req struct {
		Status string `json:"status"` // attended | registered | cancelled
	}
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	if req.Status != "attended" && req.Status != "registered" && req.Status != "cancelled" {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Status kehadiran tidak valid")
	}

	var act domain.Activity
	if err := h.db.Where("id = ?", actID).First(&act).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Kegiatan tidak ditemukan")
	}
	if claims.SystemRole != "admin" {
		if _, _, err := middleware.GetVerifiedUserOrg(h.db, claims.UserID, act.OrganizationID); err != nil {
			return response.Err(c, http.StatusForbidden, "FORBIDDEN", "Hanya pengurus organisasi penyelenggara yang dapat mencatat kehadiran")
		}
	}

	var checkedIn *time.Time
	if req.Status == "attended" {
		now := time.Now().UTC()
		checkedIn = &now
	}

	err := h.db.Transaction(func(tx *gorm.DB) error {
		res := tx.Model(&domain.ActivityRegistration{}).
			Where("id = ? AND activity_id = ?", regID, act.ID).
			Updates(map[string]any{"status": req.Status, "checked_in_at": checkedIn})
		if res.RowsAffected == 0 {
			return echo.NewHTTPError(http.StatusNotFound, "Data relawan tidak ditemukan")
		}
		var count int64
		tx.Model(&domain.ActivityRegistration{}).Where("activity_id = ? AND status != ?", act.ID, "cancelled").Count(&count)
		return tx.Model(&act).Update("registered_count", int(count)).Error
	})
	if err != nil {
		if he, ok := err.(*echo.HTTPError); ok {
			return response.Err(c, he.Code, "ATTENDANCE_ERROR", fmt.Sprint(he.Message))
		}
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal memperbarui kehadiran")
	}
	return response.OK(c, map[string]string{"status": req.Status})
}

type publishImpactReq struct {
	Summary             string  `json:"summary"`
	AttendedCount       int     `json:"attended_count"`
	TotalVolunteerHours float64 `json:"total_volunteer_hours"`
	BeforePhotoURL      string  `json:"before_photo_url"`
	AfterPhotoURL       string  `json:"after_photo_url"`
	ResolveLinkedReport bool    `json:"resolve_linked_report"`
}

func (h *Handler) PublishImpact(c echo.Context) error {
	claims := middleware.GetClaims(c)
	actID := c.Param("id")

	var req publishImpactReq
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	req.Summary = strings.TrimSpace(req.Summary)
	if len(req.Summary) < 10 {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Ringkasan dampak minimal 10 karakter")
	}

	var act domain.Activity
	if err := h.db.Preload("Organization").Where("id = ?", actID).First(&act).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Kegiatan tidak ditemukan")
	}
	if claims.SystemRole != "admin" {
		_, org, err := middleware.GetVerifiedUserOrg(h.db, claims.UserID, act.OrganizationID)
		if err != nil || org.VerificationStatus != "verified" {
			return response.Err(c, http.StatusForbidden, "FORBIDDEN", "Hanya pengurus organisasi terverifikasi yang dapat mempublikasikan laporan dampak")
		}
	}

	now := time.Now().UTC()
	var impact domain.ActivityImpactReport
	err := h.db.Transaction(func(tx *gorm.DB) error {
		// Mark registered volunteers as attended if attended_count not manually specified
		var attended int64
		tx.Model(&domain.ActivityRegistration{}).Where("activity_id = ? AND status = ?", act.ID, "attended").Count(&attended)
		if req.AttendedCount <= 0 {
			if attended > 0 {
				req.AttendedCount = int(attended)
			} else {
				// Auto-confirm registered participants when completing impact report if none marked individually
				tx.Model(&domain.ActivityRegistration{}).
					Where("activity_id = ? AND status = ?", act.ID, "registered").
					Updates(map[string]any{"status": "attended", "checked_in_at": &now})
				tx.Model(&domain.ActivityRegistration{}).Where("activity_id = ? AND status = ?", act.ID, "attended").Count(&attended)
				req.AttendedCount = int(attended)
			}
		}
		if req.TotalVolunteerHours <= 0 && req.AttendedCount > 0 {
			req.TotalVolunteerHours = float64(req.AttendedCount) * 3.0
		}

		// Upsert impact report
		var existing domain.ActivityImpactReport
		if err := tx.Where("activity_id = ?", act.ID).First(&existing).Error; err == nil {
			impact = existing
			if err := tx.Model(&impact).Updates(map[string]any{
				"summary":               req.Summary,
				"attended_count":        req.AttendedCount,
				"total_volunteer_hours": req.TotalVolunteerHours,
				"before_photo_url":      strings.TrimSpace(req.BeforePhotoURL),
				"after_photo_url":       strings.TrimSpace(req.AfterPhotoURL),
				"published_by":          claims.UserID,
				"published_at":          now,
			}).Error; err != nil {
				return err
			}
		} else {
			impact = domain.ActivityImpactReport{
				ID:                  uuid.NewString(),
				ActivityID:          act.ID,
				Summary:             req.Summary,
				AttendedCount:       req.AttendedCount,
				TotalVolunteerHours: req.TotalVolunteerHours,
				BeforePhotoURL:      strings.TrimSpace(req.BeforePhotoURL),
				AfterPhotoURL:       strings.TrimSpace(req.AfterPhotoURL),
				MetricsJSON:         "{}",
				PublishedBy:         claims.UserID,
				PublishedAt:         now,
			}
			if err := tx.Create(&impact).Error; err != nil {
				return err
			}
		}

		if err := tx.Model(&act).Update("status", "completed").Error; err != nil {
			return err
		}

		// Close linked report loop if requested and linked
		if act.LinkedReportID != nil && *act.LinkedReportID != "" && req.ResolveLinkedReport {
			var rep domain.Report
			if err := tx.Where("id = ?", *act.LinkedReportID).First(&rep).Error; err == nil {
				if req.BeforePhotoURL != "" {
					_ = tx.Create(&domain.ReportMedia{
						ID:         uuid.NewString(),
						ReportID:   rep.ID,
						FileURL:    strings.TrimSpace(req.BeforePhotoURL),
						Stage:      "before",
						Caption:    "Kondisi sebelum aksi kolaboratif",
						UploadedBy: claims.UserID,
						CreatedAt:  now,
					}).Error
				}
				if req.AfterPhotoURL != "" {
					_ = tx.Create(&domain.ReportMedia{
						ID:         uuid.NewString(),
						ReportID:   rep.ID,
						FileURL:    strings.TrimSpace(req.AfterPhotoURL),
						Stage:      "after",
						Caption:    "Kondisi sesudah aksi kolaboratif",
						UploadedBy: claims.UserID,
						CreatedAt:  now,
					}).Error
				}
				if rep.Status != "resolved" {
					fromStatus := rep.Status
					if err := tx.Model(&rep).Updates(map[string]any{
						"status":      "resolved",
						"resolved_at": &now,
						"updated_at":  now,
					}).Error; err != nil {
						return err
					}
					orgName := "Komunitas Mitra"
					if act.Organization != nil {
						orgName = act.Organization.Name
					}
					if err := tx.Create(&domain.ReportStatusLog{
						ID:          uuid.NewString(),
						ReportID:    rep.ID,
						FromStatus:  fromStatus,
						ToStatus:    "resolved",
						ActorUserID: claims.UserID,
						ActorOrgID:  &act.OrganizationID,
						Note:        fmt.Sprintf("Diselesaikan melalui CIVORA Action Network (%s): %s", orgName, req.Summary),
						EvidenceURL: strings.TrimSpace(req.AfterPhotoURL),
						CreatedAt:   now,
					}).Error; err != nil {
						return err
					}
					if rep.ReporterID != claims.UserID {
						_ = tx.Create(&domain.Notification{
							ID:            uuid.NewString(),
							UserID:        rep.ReporterID,
							Type:          "report_resolved",
							Title:         fmt.Sprintf("Laporan %s telah diselesaikan!", rep.TrackingCode),
							Body:          fmt.Sprintf("Aksi '%s' telah selesai beserta dokumentasi Before/After.", act.Title),
							ReferenceType: "report",
							ReferenceID:   rep.ID,
							CreatedAt:     now,
						}).Error
					}
				}
			}
		}

		return nil
	})
	if err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal mempublikasikan laporan dampak")
	}

	return response.Created(c, impact)
}
