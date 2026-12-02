package authmod

import (
	"net/http"
	"strings"
	"time"

	"civora/api/internal/domain"
	"civora/api/internal/platform/auth"
	"civora/api/internal/platform/config"
	"civora/api/internal/platform/middleware"
	"civora/api/internal/platform/response"

	"github.com/google/uuid"
	"github.com/labstack/echo/v4"
	"gorm.io/gorm"
)

type Handler struct {
	db  *gorm.DB
	cfg config.Config
}

func NewHandler(db *gorm.DB, cfg config.Config) *Handler {
	return &Handler{db: db, cfg: cfg}
}

type registerReq struct {
	Email    string `json:"email"`
	Password string `json:"password"`
	FullName string `json:"full_name"`
	Phone    string `json:"phone"`
}

type loginReq struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

func (h *Handler) Register(c echo.Context) error {
	var req registerReq
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	req.Email = strings.TrimSpace(strings.ToLower(req.Email))
	req.FullName = strings.TrimSpace(req.FullName)
	if req.Email == "" || !strings.Contains(req.Email, "@") {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Email tidak valid")
	}
	if len(req.Password) < 6 {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Password minimal 6 karakter")
	}
	if len(req.FullName) < 2 {
		return response.Err(c, http.StatusBadRequest, "VALIDATION_ERROR", "Nama lengkap wajib diisi")
	}

	var existing int64
	h.db.Model(&domain.User{}).Where("email = ?", req.Email).Count(&existing)
	if existing > 0 {
		return response.Err(c, http.StatusConflict, "EMAIL_EXISTS", "Email sudah terdaftar")
	}

	hash, err := auth.HashPassword(req.Password)
	if err != nil {
		return response.Err(c, http.StatusInternalServerError, "HASH_ERROR", "Gagal memproses password")
	}

	now := time.Now().UTC()
	user := domain.User{
		ID:           uuid.NewString(),
		Email:        req.Email,
		PasswordHash: hash,
		FullName:     req.FullName,
		Phone:        strings.TrimSpace(req.Phone),
		SystemRole:   "citizen",
		IsActive:     true,
		CreatedAt:    now,
		UpdatedAt:    now,
	}

	if err := h.db.Create(&user).Error; err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal mendaftarkan pengguna")
	}

	return h.issueSession(c, &user, http.StatusCreated)
}

func (h *Handler) Login(c echo.Context) error {
	var req loginReq
	if err := c.Bind(&req); err != nil {
		return response.Err(c, http.StatusBadRequest, "BAD_REQUEST", "Payload tidak valid")
	}
	email := strings.TrimSpace(strings.ToLower(req.Email))
	var user domain.User
	if err := h.db.Where("email = ?", email).First(&user).Error; err != nil {
		return response.Err(c, http.StatusUnauthorized, "INVALID_CREDENTIALS", "Email atau password salah")
	}
	if !user.IsActive {
		return response.Err(c, http.StatusForbidden, "ACCOUNT_DISABLED", "Akun dinonaktifkan")
	}
	if !auth.CheckPassword(user.PasswordHash, req.Password) {
		return response.Err(c, http.StatusUnauthorized, "INVALID_CREDENTIALS", "Email atau password salah")
	}
	return h.issueSession(c, &user, http.StatusOK)
}

func (h *Handler) Refresh(c echo.Context) error {
	cookie, err := c.Cookie(auth.RefreshTokenCookie)
	if err != nil || cookie.Value == "" {
		return response.Err(c, http.StatusUnauthorized, "NO_REFRESH_TOKEN", "Refresh token tidak ditemukan")
	}
	hash := auth.HashToken(cookie.Value)
	var rt domain.RefreshToken
	if err := h.db.Where("token_hash = ? AND revoked_at IS NULL", hash).First(&rt).Error; err != nil {
		return response.Err(c, http.StatusUnauthorized, "INVALID_REFRESH_TOKEN", "Refresh token tidak valid")
	}
	if time.Now().UTC().After(rt.ExpiresAt) {
		return response.Err(c, http.StatusUnauthorized, "EXPIRED_REFRESH_TOKEN", "Sesi refresh berakhir")
	}

	var user domain.User
	if err := h.db.Where("id = ? AND is_active = ?", rt.UserID, true).First(&user).Error; err != nil {
		return response.Err(c, http.StatusUnauthorized, "USER_NOT_FOUND", "Pengguna tidak ditemukan")
	}

	now := time.Now().UTC()
	h.db.Model(&rt).Update("revoked_at", &now)
	return h.issueSession(c, &user, http.StatusOK)
}

func (h *Handler) Logout(c echo.Context) error {
	if cookie, err := c.Cookie(auth.RefreshTokenCookie); err == nil && cookie.Value != "" {
		now := time.Now().UTC()
		h.db.Model(&domain.RefreshToken{}).
			Where("token_hash = ? AND revoked_at IS NULL", auth.HashToken(cookie.Value)).
			Update("revoked_at", &now)
	}
	c.SetCookie(auth.BuildCookie(auth.AccessTokenCookie, "", -1, h.cfg.CookieSecure))
	c.SetCookie(auth.BuildCookie(auth.RefreshTokenCookie, "", -1, h.cfg.CookieSecure))
	return response.OK(c, map[string]bool{"logged_out": true})
}

func (h *Handler) Me(c echo.Context) error {
	claims := middleware.GetClaims(c)
	var user domain.User
	if err := h.db.Where("id = ?", claims.UserID).First(&user).Error; err != nil {
		return response.Err(c, http.StatusNotFound, "NOT_FOUND", "Pengguna tidak ditemukan")
	}
	var memberships []domain.OrganizationMember
	h.db.Preload("Organization").Preload("Organization.Region").Where("user_id = ?", user.ID).Find(&memberships)

	var unreadCount int64
	h.db.Model(&domain.Notification{}).Where("user_id = ? AND read_at IS NULL", user.ID).Count(&unreadCount)

	return response.OK(c, map[string]any{
		"user":                 user,
		"memberships":          memberships,
		"unread_notifications": unreadCount,
	})
}

func (h *Handler) issueSession(c echo.Context, user *domain.User, status int) error {
	accessTok, err := auth.GenerateAccessToken(h.cfg.JWTSecret, user.ID, user.Email, user.SystemRole)
	if err != nil {
		return response.Err(c, http.StatusInternalServerError, "TOKEN_ERROR", "Gagal membuat access token")
	}
	rawRefresh, refreshHash, err := auth.GenerateRefreshToken()
	if err != nil {
		return response.Err(c, http.StatusInternalServerError, "TOKEN_ERROR", "Gagal membuat refresh token")
	}

	now := time.Now().UTC()
	rt := domain.RefreshToken{
		ID:        uuid.NewString(),
		UserID:    user.ID,
		TokenHash: refreshHash,
		ExpiresAt: now.Add(auth.RefreshTokenTTL),
		UserAgent: c.Request().UserAgent(),
		CreatedAt: now,
	}
	if err := h.db.Create(&rt).Error; err != nil {
		return response.Err(c, http.StatusInternalServerError, "DB_ERROR", "Gagal menyimpan sesi")
	}

	c.SetCookie(auth.BuildCookie(auth.AccessTokenCookie, accessTok, int(auth.AccessTokenTTL.Seconds()), h.cfg.CookieSecure))
	c.SetCookie(auth.BuildCookie(auth.RefreshTokenCookie, rawRefresh, int(auth.RefreshTokenTTL.Seconds()), h.cfg.CookieSecure))

	var memberships []domain.OrganizationMember
	h.db.Preload("Organization").Where("user_id = ?", user.ID).Find(&memberships)

	var unreadCount int64
	h.db.Model(&domain.Notification{}).Where("user_id = ? AND read_at IS NULL", user.ID).Count(&unreadCount)

	return c.JSON(status, response.Envelope{
		Data: map[string]any{
			"access_token":         accessTok,
			"user":                 user,
			"memberships":          memberships,
			"unread_notifications": unreadCount,
		},
	})
}
