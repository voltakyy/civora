package middleware

import (
	"net/http"
	"strings"

	"civora/api/internal/domain"
	"civora/api/internal/platform/auth"
	"civora/api/internal/platform/response"

	"github.com/labstack/echo/v4"
	"gorm.io/gorm"
)

const ContextClaimsKey = "civora_claims"

func extractToken(c echo.Context) string {
	header := c.Request().Header.Get("Authorization")
	if strings.HasPrefix(header, "Bearer ") {
		return strings.TrimSpace(strings.TrimPrefix(header, "Bearer "))
	}
	if cookie, err := c.Cookie(auth.AccessTokenCookie); err == nil && cookie.Value != "" {
		return cookie.Value
	}
	return ""
}

func OptionalAuth(jwtSecret string) echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c echo.Context) error {
			if tok := extractToken(c); tok != "" {
				if claims, err := auth.ParseAccessToken(jwtSecret, tok); err == nil {
					c.Set(ContextClaimsKey, claims)
				}
			}
			return next(c)
		}
	}
}

func RequireAuth(jwtSecret string) echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c echo.Context) error {
			tok := extractToken(c)
			if tok == "" {
				return response.Err(c, http.StatusUnauthorized, "UNAUTHORIZED", "Autentikasi diperlukan")
			}
			claims, err := auth.ParseAccessToken(jwtSecret, tok)
			if err != nil {
				return response.Err(c, http.StatusUnauthorized, "INVALID_TOKEN", "Sesi tidak valid atau telah berakhir")
			}
			c.Set(ContextClaimsKey, claims)
			return next(c)
		}
	}
}

func RequireAdmin() echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c echo.Context) error {
			claims := GetClaims(c)
			if claims == nil || claims.SystemRole != "admin" {
				return response.Err(c, http.StatusForbidden, "FORBIDDEN", "Akses khusus administrator")
			}
			return next(c)
		}
	}
}

func GetClaims(c echo.Context) *auth.Claims {
	val := c.Get(ContextClaimsKey)
	if val == nil {
		return nil
	}
	claims, _ := val.(*auth.Claims)
	return claims
}

func GetVerifiedUserOrg(db *gorm.DB, userID, orgID string) (*domain.OrganizationMember, *domain.Organization, error) {
	var member domain.OrganizationMember
	if err := db.Where("user_id = ? AND organization_id = ?", userID, orgID).First(&member).Error; err != nil {
		return nil, nil, err
	}
	var org domain.Organization
	if err := db.Where("id = ?", orgID).First(&org).Error; err != nil {
		return nil, nil, err
	}
	return &member, &org, nil
}
