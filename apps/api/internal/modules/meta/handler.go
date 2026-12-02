package meta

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

func (h *Handler) ListCategories(c echo.Context) error {
	scope := c.QueryParam("scope")
	q := h.db.Where("is_active = ?", true)
	if scope != "" {
		q = q.Where("scope = ?", scope)
	}
	var categories []domain.Category
	q.Order("scope asc, name asc").Find(&categories)
	return response.OK(c, categories)
}

func (h *Handler) ListRegions(c echo.Context) error {
	var regions []domain.Region
	h.db.Order("level asc, name asc").Find(&regions)
	return response.OK(c, regions)
}
