package reports

import (
	"strings"

	"civora/api/internal/domain"

	"gorm.io/gorm"
)

type TriageSuggestion struct {
	CategoryID    string   `json:"category_id"`
	CategorySlug  string   `json:"category_slug"`
	CategoryName  string   `json:"category_name"`
	Urgency       string   `json:"urgency"`
	Actionability string   `json:"actionability"`
	PriorityScore int      `json:"priority_score"`
	MatchedSignals []string `json:"matched_signals"`
	Disclaimer    string   `json:"disclaimer"`
}

func SuggestTriage(db *gorm.DB, title, description string) TriageSuggestion {
	text := strings.ToLower(strings.TrimSpace(title + " " + description))
	signals := make([]string, 0)

	catRules := []struct {
		slug     string
		keywords []string
	}{
		{"kebersihan", []string{"sampah", "selokan", "drainase", "got", "bau", "limbah", "kotor", "tersumbat", "sedimen"}},
		{"lingkungan", []string{"pohon", "taman", "rumput", "hijau", "semak", "peneduh", "banjir", "genangan", "sungai"}},
		{"fasilitas-umum", []string{"lampu", "pju", "penerangan", "gelap", "bangku", "wc", "balai", "taman bermain"}},
		{"infrastruktur", []string{"jalan", "lubang", "aspal", "jembatan", "retak", "rusak", "ambrol", "beton"}},
		{"transportasi", []string{"halte", "trotoar", "bus", "rambu", "macet", "parkir", "marka", "penyeberangan"}},
		{"keamanan", []string{"cermin", "rawan", "kecelakaan", "kabel", "tiang", "keamanan", "gelap total"}},
	}

	bestSlug := "kebersihan"
	bestScore := 0
	for _, rule := range catRules {
		score := 0
		for _, kw := range rule.keywords {
			if strings.Contains(text, kw) {
				score++
				signals = append(signals, kw)
			}
		}
		if score > bestScore {
			bestScore = score
			bestSlug = rule.slug
		}
	}

	var cat domain.Category
	if err := db.Where("scope = ? AND slug = ? AND is_active = ?", "report", bestSlug, true).First(&cat).Error; err != nil {
		_ = db.Where("scope = ? AND is_active = ?", "report", true).Order("name asc").First(&cat).Error
	}

	// Urgency classification
	urgency := "medium"
	priority := 55
	criticalKeywords := []string{"kecelakaan", "kabel", "gelap total", "lubang dalam", "ambrol", "membahayakan", "darurat", "banjir"}
	highKeywords := []string{"tersumbat", "menumpuk", "padam", "rusak", "pecah", "meluap", "bau"}

	critHits := 0
	for _, kw := range criticalKeywords {
		if strings.Contains(text, kw) {
			critHits++
		}
	}
	highHits := 0
	for _, kw := range highKeywords {
		if strings.Contains(text, kw) {
			highHits++
		}
	}
	if critHits > 0 {
		urgency = "critical"
		priority = 88 + minInt(critHits*3, 10)
	} else if highHits > 0 {
		urgency = "high"
		priority = 72 + minInt(highHits*4, 14)
	} else if bestScore == 0 {
		urgency = "low"
		priority = 38
	}

	// Actionability classification
	actionability := "hybrid"
	commKeywords := []string{"sampah", "taman", "rumput", "kerja bakti", "semak", "peneduh", "edukasi", "bersih"}
	authKeywords := []string{"aspal", "lubang", "pju", "listrik", "kabel", "halte", "jembatan", "rambu", "cermin", "beton"}
	hybridKeywords := []string{"drainase", "selokan", "got", "banjir", "saluran", "sungai", "balai"}

	commHits := countHits(text, commKeywords)
	authHits := countHits(text, authKeywords)
	hybridHits := countHits(text, hybridKeywords)

	switch {
	case hybridHits > 0 || (commHits > 0 && authHits > 0):
		actionability = "hybrid"
	case authHits > commHits:
		actionability = "authority_only"
	case commHits > 0:
		actionability = "community_solvable"
	default:
		if bestSlug == "infrastruktur" || bestSlug == "transportasi" || bestSlug == "keamanan" || bestSlug == "fasilitas-umum" {
			actionability = "authority_only"
		} else {
			actionability = "community_solvable"
		}
	}

	if len(signals) == 0 {
		signals = []string{"analisis-konteks-umum"}
	}

	return TriageSuggestion{
		CategoryID:     cat.ID,
		CategorySlug:   cat.Slug,
		CategoryName:   cat.Name,
		Urgency:        urgency,
		Actionability:  actionability,
		PriorityScore:  priority,
		MatchedSignals: uniqueStrings(signals),
		Disclaimer:     "Saran otomatis sistem sebagai alat bantu peninjauan manusia, bukan keputusan resmi instansi.",
	}
}

func countHits(text string, keywords []string) int {
	n := 0
	for _, kw := range keywords {
		if strings.Contains(text, kw) {
			n++
		}
	}
	return n
}

func minInt(a, b int) int {
	if a < b {
		return a
	}
	return b
}

func uniqueStrings(in []string) []string {
	seen := map[string]bool{}
	out := make([]string, 0, len(in))
	for _, s := range in {
		if !seen[s] {
			seen[s] = true
			out = append(out, s)
		}
	}
	return out
}
