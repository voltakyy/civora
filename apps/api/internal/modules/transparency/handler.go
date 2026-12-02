package transparency

import (
	"civora/api/internal/domain"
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

func (h *Handler) Feed(c echo.Context) error {
	var logs []domain.ReportStatusLog
	h.db.Preload("ActorUser").Preload("ActorOrg").
		Order("created_at desc").
		Limit(25).
		Find(&logs)

	type logEntry struct {
		ID           string `json:"id"`
		ReportID     string `json:"report_id"`
		TrackingCode string `json:"tracking_code"`
		ReportTitle  string `json:"report_title"`
		FromStatus   string `json:"from_status"`
		ToStatus     string `json:"to_status"`
		ActorName    string `json:"actor_name"`
		ActorOrgName string `json:"actor_org_name"`
		Note         string `json:"note"`
		EvidenceURL  string `json:"evidence_url"`
		CreatedAt    any    `json:"created_at"`
	}

	logEntries := make([]logEntry, 0, len(logs))
	for _, l := range logs {
		var rep domain.Report
		if err := h.db.Where("id = ?", l.ReportID).First(&rep).Error; err != nil {
			continue
		}
		actorName := "Sistem / Petugas"
		if l.ActorUser != nil {
			if rep.IsAnonymous && l.ToStatus == "submitted" {
				actorName = "Warga (Anonim)"
			} else {
				actorName = l.ActorUser.FullName
			}
		}
		orgName := ""
		if l.ActorOrg != nil {
			orgName = l.ActorOrg.Name
		}
		logEntries = append(logEntries, logEntry{
			ID:           l.ID,
			ReportID:     l.ReportID,
			TrackingCode: rep.TrackingCode,
			ReportTitle:  rep.Title,
			FromStatus:   l.FromStatus,
			ToStatus:     l.ToStatus,
			ActorName:    actorName,
			ActorOrgName: orgName,
			Note:         l.Note,
			EvidenceURL:  l.EvidenceURL,
			CreatedAt:    l.CreatedAt,
		})
	}

	var impacts []domain.ActivityImpactReport
	h.db.Order("published_at desc").Limit(12).Find(&impacts)

	type impactShowcase struct {
		Impact       domain.ActivityImpactReport `json:"impact"`
		Activity     domain.Activity             `json:"activity"`
		LinkedReport *domain.Report              `json:"linked_report,omitempty"`
	}
	showcases := make([]impactShowcase, 0, len(impacts))
	for _, imp := range impacts {
		var act domain.Activity
		if err := h.db.Preload("Organization").Preload("Region").Preload("Category").Where("id = ?", imp.ActivityID).First(&act).Error; err != nil {
			continue
		}
		var repPtr *domain.Report
		if act.LinkedReportID != nil && *act.LinkedReportID != "" {
			var rep domain.Report
			if err := h.db.Where("id = ?", *act.LinkedReportID).First(&rep).Error; err == nil {
				repPtr = &rep
			}
		}
		showcases = append(showcases, impactShowcase{
			Impact:       imp,
			Activity:     act,
			LinkedReport: repPtr,
		})
	}

	return response.OK(c, map[string]any{
		"status_feed":     logEntries,
		"impact_showcase": showcases,
	})
}
