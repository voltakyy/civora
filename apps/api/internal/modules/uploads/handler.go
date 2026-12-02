package uploads

import (
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"civora/api/internal/platform/config"
	"civora/api/internal/platform/response"

	"github.com/google/uuid"
	"github.com/labstack/echo/v4"
)

type Handler struct {
	cfg config.Config
}

func NewHandler(cfg config.Config) *Handler {
	_ = os.MkdirAll(cfg.UploadDir, 0o755)
	return &Handler{cfg: cfg}
}

const maxUploadSize = 5 * 1024 * 1024 // 5MB

func (h *Handler) Upload(c echo.Context) error {
	file, err := c.FormFile("file")
	if err != nil {
		return response.Err(c, http.StatusBadRequest, "NO_FILE", "File gambar wajib diunggah (field: file)")
	}
	if file.Size > maxUploadSize {
		return response.Err(c, http.StatusBadRequest, "FILE_TOO_LARGE", "Ukuran file maksimal 5MB")
	}

	src, err := file.Open()
	if err != nil {
		return response.Err(c, http.StatusInternalServerError, "OPEN_ERROR", "Gagal membaca file")
	}
	defer src.Close()

	head := make([]byte, 512)
	n, _ := src.Read(head)
	mimeType := http.DetectContentType(head[:n])

	var ext string
	switch mimeType {
	case "image/jpeg":
		ext = ".jpg"
	case "image/png":
		ext = ".png"
	case "image/webp":
		ext = ".webp"
	default:
		// Allow SVG only if explicit .svg? Better restrict user uploads to jpg/png/webp for safety
		return response.Err(c, http.StatusBadRequest, "INVALID_FILE_TYPE", "Hanya mendukung format JPG, PNG, atau WEBP")
	}

	if _, err := src.Seek(0, io.SeekStart); err != nil {
		return response.Err(c, http.StatusInternalServerError, "SEEK_ERROR", "Gagal memproses file")
	}

	if err := os.MkdirAll(h.cfg.UploadDir, 0o755); err != nil {
		return response.Err(c, http.StatusInternalServerError, "STORAGE_ERROR", "Direktori upload tidak tersedia")
	}

	filename := uuid.NewString() + ext
	dstPath := filepath.Join(h.cfg.UploadDir, filename)
	dst, err := os.Create(dstPath)
	if err != nil {
		return response.Err(c, http.StatusInternalServerError, "WRITE_ERROR", "Gagal menyimpan file")
	}
	defer dst.Close()

	if _, err := io.Copy(dst, src); err != nil {
		return response.Err(c, http.StatusInternalServerError, "WRITE_ERROR", "Gagal menyalin file")
	}

	return response.Created(c, map[string]string{
		"url":      "/uploads/" + filename,
		"filename": filename,
		"mime":     strings.TrimSpace(mimeType),
	})
}
