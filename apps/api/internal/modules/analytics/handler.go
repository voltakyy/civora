package analytics

import (
	"bytes"
	"encoding/csv"
	"fmt"
	"math"
	"net/http"
	"sort"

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

func (h *Handler) Overview(c echo.Context) error {
	var totalReports int64
	var verifiedReports int64
	var resolvedReports int64
	var inProgressReports int64
	var activeCommunities int64
	var completedActivities int64
	var volunteerAttendances int64
	var totalVolunteerHours float64
	var totalProposals int64
	var totalServices int64
	var actionNetworkLinked int64

	h.db.Model(&domain.Report{}).Count(&totalReports)
	h.db.Model(&domain.Report{}).Where("status IN ?", []string{"verified", "forwarded_to_authority", "in_progress", "resolved"}).Count(&verifiedReports)
	h.db.Model(&domain.Report{}).Where("status = ?", "resolved").Count(&resolvedReports)
	h.db.Model(&domain.Report{}).Where("status IN ?", []string{"forwarded_to_authority", "in_progress"}).Count(&inProgressReports)
	h.db.Model(&domain.Organization{}).Where("type IN ? AND verification_status = ?", []string{"community", "educational"}, "verified").Count(&activeCommunities)
	h.db.Model(&domain.Activity{}).Where("status = ?", "completed").Count(&completedActivities)
	h.db.Model(&domain.ActivityRegistration{}).Where("status = ?", "attended").Count(&volunteerAttendances)
	h.db.Model(&domain.Proposal{}).Count(&totalProposals)
	h.db.Model(&domain.PublicService{}).Count(&totalServices)
	h.db.Model(&domain.Activity{}).Where("linked_report_id IS NOT NULL").Count(&actionNetworkLinked)

	var impacts []domain.ActivityImpactReport
	h.db.Find(&impacts)
	for _, imp := range impacts {
		totalVolunteerHours += imp.TotalVolunteerHours
	}

	resolutionRate := 0.0
	if verifiedReports > 0 {
		resolutionRate = math.Round((float64(resolvedReports)/float64(verifiedReports))*1000) / 10.0
	}

	// Compute Median Resolution Time in hours across resolved reports with verified_at and resolved_at
	var resolvedList []domain.Report
	h.db.Where("status = ? AND resolved_at IS NOT NULL", "resolved").Find(&resolvedList)
	durations := make([]float64, 0, len(resolvedList))
	for _, r := range resolvedList {
		start := r.CreatedAt
		if r.VerifiedAt != nil {
			start = *r.VerifiedAt
		}
		if r.ResolvedAt != nil && r.ResolvedAt.After(start) {
			durations = append(durations, r.ResolvedAt.Sub(start).Hours())
		}
	}
	medianHours := 0.0
	if len(durations) > 0 {
		sort.Float64s(durations)
		mid := len(durations) / 2
		if len(durations)%2 == 0 {
			medianHours = (durations[mid-1] + durations[mid]) / 2.0
		} else {
			medianHours = durations[mid]
		}
		medianHours = math.Round(medianHours*10) / 10.0
	}

	// Category breakdown for reports
	var allReports []domain.Report
	h.db.Preload("Category").Preload("Region").Find(&allReports)

	catCounts := map[string]int{}
	statusCounts := map[string]int{}
	monthCounts := map[string]struct {
		Submitted int
		Resolved  int
	}{}

	type mapPoint struct {
		ID            string  `json:"id"`
		TrackingCode  string  `json:"tracking_code"`
		Title         string  `json:"title"`
		Status        string  `json:"status"`
		Urgency       string  `json:"urgency"`
		Actionability string  `json:"actionability"`
		Category      string  `json:"category"`
		Region        string  `json:"region"`
		Latitude      float64 `json:"latitude"`
		Longitude     float64 `json:"longitude"`
	}
	mapPoints := make([]mapPoint, 0, len(allReports))

	for _, r := range allReports {
		catName := "Lainnya"
		if r.Category != nil {
			catName = r.Category.Name
		}
		regName := ""
		if r.Region != nil {
			regName = r.Region.Name
		}
		catCounts[catName]++
		statusCounts[r.Status]++

		ym := r.CreatedAt.Format("2006-01")
		entry := monthCounts[ym]
		entry.Submitted++
		if r.Status == "resolved" {
			entry.Resolved++
		}
		monthCounts[ym] = entry

		mapPoints = append(mapPoints, mapPoint{
			ID:            r.ID,
			TrackingCode:  r.TrackingCode,
			Title:         r.Title,
			Status:        r.Status,
			Urgency:       r.Urgency,
			Actionability: r.Actionability,
			Category:      catName,
			Region:        regName,
			Latitude:      r.Latitude,
			Longitude:     r.Longitude,
		})
	}

	type kvCount struct {
		Name  string `json:"name"`
		Count int    `json:"count"`
	}
	byCategory := make([]kvCount, 0, len(catCounts))
	for k, v := range catCounts {
		byCategory = append(byCategory, kvCount{Name: k, Count: v})
	}
	sort.Slice(byCategory, func(i, j int) bool { return byCategory[i].Count > byCategory[j].Count })

	byStatus := make([]kvCount, 0, len(statusCounts))
	for k, v := range statusCounts {
		byStatus = append(byStatus, kvCount{Name: k, Count: v})
	}

	months := make([]string, 0, len(monthCounts))
	for k := range monthCounts {
		months = append(months, k)
	}
	sort.Strings(months)
	type trendItem struct {
		Month     string `json:"month"`
		Submitted int    `json:"submitted"`
		Resolved  int    `json:"resolved"`
	}
	monthlyTrend := make([]trendItem, 0, len(months))
	for _, m := range months {
		v := monthCounts[m]
		monthlyTrend = append(monthlyTrend, trendItem{
			Month:     m,
			Submitted: v.Submitted,
			Resolved:  v.Resolved,
		})
	}

	return response.OK(c, map[string]any{
		"kpis": map[string]any{
			"total_reports":           totalReports,
			"verified_reports":        verifiedReports,
			"resolved_reports":        resolvedReports,
			"in_progress_reports":     inProgressReports,
			"resolution_rate_percent": resolutionRate,
			"median_resolution_hours": medianHours,
			"active_communities":      activeCommunities,
			"completed_activities":    completedActivities,
			"volunteer_attendances":   volunteerAttendances,
			"total_volunteer_hours":   math.Round(totalVolunteerHours*10) / 10.0,
			"total_proposals":         totalProposals,
			"total_services":          totalServices,
			"action_network_linked":   actionNetworkLinked,
		},
		"by_category":   byCategory,
		"by_status":     byStatus,
		"monthly_trend": monthlyTrend,
		"map_points":    mapPoints,
	})
}

func (h *Handler) ExportCSV(c echo.Context) error {
	var reports []domain.Report
	h.db.Preload("Category").Preload("Region").Order("created_at desc").Find(&reports)

	var buf bytes.Buffer
	w := csv.NewWriter(&buf)
	_ = w.Write([]string{
		"tracking_code",
		"title",
		"category",
		"region",
		"status",
		"actionability",
		"urgency",
		"support_count",
		"created_at",
		"resolved_at",
		"is_simulated",
	})

	for _, r := range reports {
		cat := ""
		if r.Category != nil {
			cat = r.Category.Name
		}
		reg := ""
		if r.Region != nil {
			reg = r.Region.Name
		}
		resAt := ""
		if r.ResolvedAt != nil {
			resAt = r.ResolvedAt.Format("2006-01-02T15:04:05Z")
		}
		_ = w.Write([]string{
			r.TrackingCode,
			r.Title,
			cat,
			reg,
			r.Status,
			r.Actionability,
			r.Urgency,
			fmt.Sprintf("%d", r.SupportCount),
			r.CreatedAt.Format("2006-01-02T15:04:05Z"),
			resAt,
			fmt.Sprintf("%t", r.IsSimulated),
		})
	}
	w.Flush()

	c.Response().Header().Set("Content-Disposition", `attachment; filename="civora-insight-reports.csv"`)
	return c.Blob(http.StatusOK, "text/csv; charset=utf-8", buf.Bytes())
}
