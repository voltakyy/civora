package server

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"civora/api/internal/domain"
	"civora/api/internal/platform/config"
	"civora/api/internal/platform/db"
	"civora/api/internal/seed"
)

func doJSON(t *testing.T, handler http.Handler, method, path, token string, body any) (int, map[string]any) {
	t.Helper()
	var buf bytes.Buffer
	if body != nil {
		if err := json.NewEncoder(&buf).Encode(body); err != nil {
			t.Fatal(err)
		}
	}
	req := httptest.NewRequest(method, path, &buf)
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)

	var parsed map[string]any
	_ = json.Unmarshal(rec.Body.Bytes(), &parsed)
	return rec.Code, parsed
}

func loginAs(t *testing.T, handler http.Handler, email string) string {
	t.Helper()
	code, res := doJSON(t, handler, http.MethodPost, "/api/v1/auth/login", "", map[string]string{
		"email":    email,
		"password": "civora2027",
	})
	if code != http.StatusOK {
		t.Fatalf("login failed for %s: code=%d body=%v", email, code, res)
	}
	data := res["data"].(map[string]any)
	return data["access_token"].(string)
}

func TestGoldenPathActionNetworkE2E(t *testing.T) {
	cfg := config.Config{
		Port:        "8080",
		DBDriver:    "sqlite",
		DatabaseURL: ":memory:",
		JWTSecret:   "test_secret_key_for_civora_e2e_2027",
		UploadDir:   t.TempDir(),
		CORSOrigins: []string{"*"},
	}

	gdb, err := db.Open(cfg)
	if err != nil {
		t.Fatalf("db open: %v", err)
	}
	if err := seed.SeedIfEmpty(gdb, cfg.UploadDir); err != nil {
		t.Fatalf("seed: %v", err)
	}

	e := NewEcho(gdb, cfg)

	// 1. Login as Citizen, Community Org, Admin
	citizenTok := loginAs(t, e, "warga@civora.id")
	commTok := loginAs(t, e, "komunitas@civora.id")
	adminTok := loginAs(t, e, "admin@civora.id")

	// Fetch category, region, and verified community org
	var cat domain.Category
	gdb.Where("scope = ?", "report").First(&cat)
	var actCat domain.Category
	gdb.Where("scope = ?", "activity").First(&actCat)
	var reg domain.Region
	gdb.Where("level = ?", "district").First(&reg)
	var commOrg domain.Organization
	gdb.Where("slug = ?", "komunitas-hijau-tembalang").First(&commOrg)

	// 2. Citizen creates a report
	code, repRes := doJSON(t, e, http.MethodPost, "/api/v1/reports", citizenTok, map[string]any{
		"category_id":  cat.ID,
		"region_id":    reg.ID,
		"title":        "Selokan Jalan Banjarsari Tersumbat Daun dan Plastik",
		"description":  "Air meluap ke badan jalan saat hujan karena saluran tertutup sampah.",
		"urgency":      "high",
		"latitude":     -7.0545,
		"longitude":    110.4395,
		"address_text": "Jl. Banjarsari Selatan No. 12",
	})
	if code != http.StatusCreated {
		t.Fatalf("create report failed: %d %v", code, repRes)
	}
	reportID := repRes["data"].(map[string]any)["id"].(string)

	// 3. Duplicate check detects the report within 400m
	code, dupRes := doJSON(t, e, http.MethodGet, "/api/v1/reports/duplicates/check?lat=-7.0546&lng=110.4396&category_id="+cat.ID, "", nil)
	if code != http.StatusOK {
		t.Fatalf("duplicate check failed: %d", code)
	}
	dups := dupRes["data"].([]any)
	if len(dups) == 0 {
		t.Fatalf("expected duplicate warning match within 400m")
	}

	// 4. Invalid direct transition (submitted -> resolved) must fail
	code, _ = doJSON(t, e, http.MethodPatch, "/api/v1/reports/"+reportID+"/status", adminTok, map[string]any{
		"to_status": "resolved",
		"note":      "Cannot jump straight to resolved",
	})
	if code != http.StatusBadRequest {
		t.Fatalf("expected 400 for invalid transition, got %d", code)
	}

	// 5. Admin verifies report & classifies as community_solvable
	code, _ = doJSON(t, e, http.MethodPatch, "/api/v1/reports/"+reportID+"/status", adminTok, map[string]any{
		"to_status":     "verified",
		"actionability": "community_solvable",
		"note":          "Terverifikasi valid dan dapat ditangani lewat Action Network.",
	})
	if code != http.StatusOK {
		t.Fatalf("verify report failed: %d", code)
	}

	// 6. Community Org creates linked activity via Action Network
	code, actRes := doJSON(t, e, http.MethodPost, "/api/v1/activities", commTok, map[string]any{
		"organization_id":  commOrg.ID,
		"linked_report_id": reportID,
		"category_id":      actCat.ID,
		"region_id":        reg.ID,
		"title":            "Aksi Bersih Selokan Jl. Banjarsari",
		"description":      "Pembersihan saluran dan pengangkutan sampah bersama relawan.",
		"latitude":         -7.0545,
		"longitude":        110.4395,
		"location_name":    "Jl. Banjarsari Selatan No. 12",
		"volunteer_quota":  15,
	})
	if code != http.StatusCreated {
		t.Fatalf("create linked activity failed: %d %v", code, actRes)
	}
	actID := actRes["data"].(map[string]any)["id"].(string)

	// 7. Citizen registers as volunteer
	code, regRes := doJSON(t, e, http.MethodPost, "/api/v1/activities/"+actID+"/register", citizenTok, map[string]any{
		"note": "Siap hadir pagi hari",
	})
	if code != http.StatusCreated {
		t.Fatalf("volunteer register failed: %d %v", code, regRes)
	}

	// 8. Community Org publishes Before/After impact report and closes linked report
	code, impRes := doJSON(t, e, http.MethodPost, "/api/v1/activities/"+actID+"/impact", commTok, map[string]any{
		"summary":               "Selokan sepanjang 80m telah dibersihkan dari sampah dan lumpur.",
		"attended_count":        12,
		"total_volunteer_hours": 36,
		"before_photo_url":      "/uploads/demo-river-before.svg",
		"after_photo_url":       "/uploads/demo-river-after.svg",
		"resolve_linked_report": true,
	})
	if code != http.StatusCreated {
		t.Fatalf("publish impact failed: %d %v", code, impRes)
	}

	// 9. Verify report is now resolved and has complete audit logs
	code, detailRes := doJSON(t, e, http.MethodGet, "/api/v1/reports/"+reportID, "", nil)
	if code != http.StatusOK {
		t.Fatalf("get report detail failed: %d", code)
	}
	repData := detailRes["data"].(map[string]any)
	repObj := repData["report"].(map[string]any)
	if repObj["status"] != "resolved" {
		t.Fatalf("expected resolved status, got %v", repObj["status"])
	}
	logs := repData["status_logs"].([]any)
	if len(logs) < 4 {
		t.Fatalf("expected >=4 status audit logs (submitted, verified, in_progress, resolved), got %d", len(logs))
	}

	// 10. Verify Analytics Overview returns healthy KPIs
	code, anaRes := doJSON(t, e, http.MethodGet, "/api/v1/analytics/overview", "", nil)
	if code != http.StatusOK {
		t.Fatalf("analytics overview failed: %d", code)
	}
	kpis := anaRes["data"].(map[string]any)["kpis"].(map[string]any)
	if int(kpis["resolved_reports"].(float64)) < 3 {
		t.Fatalf("expected >=3 resolved reports in analytics, got %v", kpis["resolved_reports"])
	}

	// 11. Verify Smart Triage Suggestion
	code, triRes := doJSON(t, e, http.MethodPost, "/api/v1/reports/triage/suggest", citizenTok, map[string]string{
		"title":       "Tumpukan sampah dan rumput liar di taman warga",
		"description": "Butuh kerja bakti pembersihan bersama warga sekitar.",
	})
	if code != http.StatusOK {
		t.Fatalf("triage suggest failed: %d %v", code, triRes)
	}
	if triRes["data"].(map[string]any)["actionability"] != "community_solvable" {
		t.Fatalf("expected community_solvable suggestion, got %v", triRes["data"])
	}

	// 12. Verify User Contribution Summary
	code, sumRes := doJSON(t, e, http.MethodGet, "/api/v1/users/me/summary", citizenTok, nil)
	if code != http.StatusOK {
		t.Fatalf("user summary failed: %d %v", code, sumRes)
	}
	if int(sumRes["data"].(map[string]any)["reports_count"].(float64)) < 1 {
		t.Fatalf("expected reports_count >= 1")
	}

	// 13. Verify Admin Governance Endpoints (forbidden for citizen, OK for admin)
	code, _ = doJSON(t, e, http.MethodGet, "/api/v1/admin/users", citizenTok, nil)
	if code != http.StatusForbidden {
		t.Fatalf("expected 403 for citizen accessing admin/users, got %d", code)
	}
	code, adminUsers := doJSON(t, e, http.MethodGet, "/api/v1/admin/users", adminTok, nil)
	if code != http.StatusOK || len(adminUsers["data"].([]any)) < 5 {
		t.Fatalf("admin/users failed: %d", code)
	}
	code, newCat := doJSON(t, e, http.MethodPost, "/api/v1/admin/categories", adminTok, map[string]string{
		"name":  "Sanitasi Kampung",
		"scope": "report",
		"icon":  "droplets",
	})
	if code != http.StatusCreated {
		t.Fatalf("admin create category failed: %d %v", code, newCat)
	}
	code, auditRes := doJSON(t, e, http.MethodGet, "/api/v1/admin/audit-logs", adminTok, nil)
	if code != http.StatusOK || len(auditRes["data"].([]any)) == 0 {
		t.Fatalf("admin/audit-logs failed: %d", code)
	}

	// 14. Verify Analytics CSV Export
	csvReq := httptest.NewRequest(http.MethodGet, "/api/v1/analytics/export.csv", nil)
	csvRec := httptest.NewRecorder()
	e.ServeHTTP(csvRec, csvReq)
	if csvRec.Code != http.StatusOK || !strings.Contains(csvRec.Body.String(), "tracking_code,title,category") {
		t.Fatalf("csv export failed: code=%d", csvRec.Code)
	}
}
