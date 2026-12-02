package response

import (
	"net/http"

	"github.com/labstack/echo/v4"
)

type Meta struct {
	Page  int   `json:"page,omitempty"`
	Limit int   `json:"limit,omitempty"`
	Total int64 `json:"total,omitempty"`
}

type Envelope struct {
	Data any   `json:"data"`
	Meta *Meta `json:"meta,omitempty"`
}

type ErrorBody struct {
	Code    string `json:"code"`
	Message string `json:"message"`
	Details any    `json:"details,omitempty"`
}

type ErrorEnvelope struct {
	Error ErrorBody `json:"error"`
}

func OK(c echo.Context, data any) error {
	return c.JSON(http.StatusOK, Envelope{Data: data})
}

func OKList(c echo.Context, data any, page, limit int, total int64) error {
	return c.JSON(http.StatusOK, Envelope{
		Data: data,
		Meta: &Meta{Page: page, Limit: limit, Total: total},
	})
}

func Created(c echo.Context, data any) error {
	return c.JSON(http.StatusCreated, Envelope{Data: data})
}

func Err(c echo.Context, status int, code, message string, details ...any) error {
	var det any
	if len(details) > 0 {
		det = details[0]
	}
	return c.JSON(status, ErrorEnvelope{
		Error: ErrorBody{
			Code:    code,
			Message: message,
			Details: det,
		},
	})
}
