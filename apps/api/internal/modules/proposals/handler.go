package proposals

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
	q := h.db.Preload("Author").Preload("Category").Preload("Region")
	if status := c.QueryParam("status"); status != "" {
		q = q.Where("status = ?", status)
	}
	if catID := c.QueryParam("category_id"); catID != "" {
		q = q.Where("category_id = ?", catID)
	}
	if regID := c.QueryParam("region_id"); regID != "" {
		q = q.Where("region_id = ?", regID)
	}
	if search := strings.TrimSpace(c.QueryParam("q")); search != "" {
		like := "%" + strings.ToLower(search) + "%"
		q = q.Where("LOWER(title) LIKE ? OR LOWER(problem_context) LIKE ? OR LOWER(proposed_solution) LIKE ?", like, like, like)
	}

	var list []domain.Proposal
	q.Order("support_count desc, created_at desc").Find(&list)

	claims := middleware.GetClaims(c)
	votedMap := map[string]bool{}
	if claims != nil && len(list) > 0 {
		ids := make([]string, len(list))
		for i, p := range list {
			ids[i] = p.ID
		}
		var votes []domain.ProposalVote
		h.db.Where("user_id = ? AND proposal_id IN ?", claims.UserID, ids).Find(&votes)
		for _, v := range votes {
			votedMap[v.ProposalID] = true
		}
	}

	type dto struct {
		domain.Proposal
		UserVoted    bool `json:"user_voted"`
		CommentCount int64 `json:"comment_count"`
	}
	out := make([]dto, len(list))
	for i := range list {
		var cc int64
		h.db.Model(&domain.ProposalComment{}).Where("proposal_id = ?", list[i].ID).Count(&cc)
		out[i] = dto{
			Proposal:     list[i],
			UserVoted:    votedMap[list[i].ID],
			CommentCount: cc,
		}
	}
	return response.OK(c, out)
}

func (h *Handler) Get(c echo.Context) error {
	id := c.Param("id")
	var p domain.Proposal
	if err := h.db.Preload("Author").Preload("Category").Preload("Region").Where("id = ?", id).First(&p).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Usulan tidak ditemukan")
	}
	var comments []domain.ProposalComment
	h.db.Preload("User").Preload("Organization").Where("proposal_id = ?", p.ID).Order("created_at asc").Find(&comments)

	userVoted := false
	if claims := middleware.GetClaims(c); claims != nil {
		var cnt int64
		h.db.Model(&domain.ProposalVote{}).Where("proposal_id = ? AND user_id = ?", p.ID, claims.UserID).Count(&cnt)
		userVoted = cnt > 0
	}
	return response.OK(c, map[string]any{
		"proposal":   p,
		"comments":   comments,
		"user_voted": userVoted,
	})
}

type createProposalReq struct {
	CategoryID       string  `json:"category_id"`
	RegionID         string  `json:"region_id"`
	Title            string  `json:"title"`
	ProblemContext   string  `json:"problem_context"`
	ProposedSolution string  `json:"proposed_solution"`
	ExpectedImpact   string  `json:"expected_impact"`
	Latitude         float64 `json:"latitude"`
	Longitude        float64 `json:"longitude"`
	AddressText      string  `json:"address_text"`
}

func (h *Handler) Create(c echo.Context) error {
	claims := middleware.GetClaims(c)
	var req createProposalReq
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	req.Title = strings.TrimSpace(req.Title)
	req.ProblemContext = strings.TrimSpace(req.ProblemContext)
	req.ProposedSolution = strings.TrimSpace(req.ProposedSolution)
	req.ExpectedImpact = strings.TrimSpace(req.ExpectedImpact)
	if len(req.Title) < 5 || len(req.ProposedSolution) < 10 {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Judul dan solusi yang diusulkan wajib diisi")
	}

	now := time.Now().UTC()
	p := domain.Proposal{
		ID:               uuid.NewString(),
		AuthorID:         claims.UserID,
		CategoryID:       req.CategoryID,
		RegionID:         req.RegionID,
		Title:            req.Title,
		ProblemContext:   req.ProblemContext,
		ProposedSolution: req.ProposedSolution,
		ExpectedImpact:   req.ExpectedImpact,
		Latitude:         req.Latitude,
		Longitude:        req.Longitude,
		AddressText:      strings.TrimSpace(req.AddressText),
		Status:           "open",
		SupportCount:     1,
		IsSimulated:      false,
		CreatedAt:        now,
		UpdatedAt:        now,
	}

	err := h.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&p).Error; err != nil {
			return err
		}
		return tx.Create(&domain.ProposalVote{
			ProposalID: p.ID,
			UserID:     claims.UserID,
			CreatedAt:  now,
		}).Error
	})
	if err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal menyimpan usulan")
	}

	h.db.Preload("Author").Preload("Category").Preload("Region").First(&p, "id = ?", p.ID)
	return response.Created(c, p)
}

func (h *Handler) ToggleVote(c echo.Context) error {
	claims := middleware.GetClaims(c)
	id := c.Param("id")

	var p domain.Proposal
	if err := h.db.Where("id = ?", id).First(&p).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Usulan tidak ditemukan")
	}

	var voted bool
	err := h.db.Transaction(func(tx *gorm.DB) error {
		var existing domain.ProposalVote
		if err := tx.Where("proposal_id = ? AND user_id = ?", p.ID, claims.UserID).First(&existing).Error; err == nil {
			if err := tx.Delete(&existing).Error; err != nil {
				return err
			}
			voted = false
		} else {
			if err := tx.Create(&domain.ProposalVote{
				ProposalID: p.ID,
				UserID:     claims.UserID,
				CreatedAt:  time.Now().UTC(),
			}).Error; err != nil {
				return err
			}
			voted = true
		}
		var count int64
		tx.Model(&domain.ProposalVote{}).Where("proposal_id = ?", p.ID).Count(&count)
		p.SupportCount = int(count)
		return tx.Model(&p).Update("support_count", p.SupportCount).Error
	})
	if err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal memperbarui dukungan")
	}

	return response.OK(c, map[string]any{
		"proposal_id":   p.ID,
		"voted":         voted,
		"support_count": p.SupportCount,
	})
}

func (h *Handler) AddComment(c echo.Context) error {
	claims := middleware.GetClaims(c)
	id := c.Param("id")
	var req struct {
		Body           string  `json:"body"`
		OrganizationID *string `json:"organization_id"`
	}
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	req.Body = strings.TrimSpace(req.Body)
	if len(req.Body) < 2 {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Komentar tidak boleh kosong")
	}

	var p domain.Proposal
	if err := h.db.Where("id = ?", id).First(&p).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Usulan tidak ditemukan")
	}

	isOfficial := claims.SystemRole == "admin"
	var orgID *string
	if req.OrganizationID != nil && *req.OrganizationID != "" {
		if _, org, err := middleware.GetVerifiedUserOrg(h.db, claims.UserID, *req.OrganizationID); err == nil && org.VerificationStatus == "verified" && org.Type == "authority" {
			orgID = &org.ID
			isOfficial = true
		}
	}

	comment := domain.ProposalComment{
		ID:                 uuid.NewString(),
		ProposalID:         p.ID,
		UserID:             claims.UserID,
		OrganizationID:     orgID,
		Body:               req.Body,
		IsOfficialResponse: isOfficial,
		CreatedAt:          time.Now().UTC(),
	}
	if err := h.db.Create(&comment).Error; err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal menyimpan komentar")
	}
	h.db.Preload("User").Preload("Organization").First(&comment, "id = ?", comment.ID)
	return response.Created(c, comment)
}

func (h *Handler) UpdateStatus(c echo.Context) error {
	claims := middleware.GetClaims(c)
	id := c.Param("id")

	var req struct {
		Status string `json:"status"` // open | under_review | responded | adopted | archived
	}
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	if req.Status != "open" && req.Status != "under_review" && req.Status != "responded" && req.Status != "adopted" && req.Status != "archived" {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Status usulan tidak valid")
	}

	if claims.SystemRole != "admin" {
		var cnt int64
		h.db.Table("organization_members").
			Joins("JOIN organizations ON organizations.id = organization_members.organization_id").
			Where("organization_members.user_id = ? AND organizations.type = ? AND organizations.verification_status = ?", claims.UserID, "authority", "verified").
			Count(&cnt)
		if cnt == 0 {
			return response.Err(c, http.StatusForbidden, "FORBIDDEN", "Hanya admin atau instansi mitra terverifikasi yang dapat memperbarui status usulan")
		}
	}

	res := h.db.Model(&domain.Proposal{}).Where("id = ?", id).Updates(map[string]any{
		"status":     req.Status,
		"updated_at": time.Now().UTC(),
	})
	if res.RowsAffected == 0 {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Usulan tidak ditemukan")
	}
	var p domain.Proposal
	h.db.Preload("Author").Preload("Category").Preload("Region").First(&p, "id = ?", id)
	return response.OK(c, p)
}
