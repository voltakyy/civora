package reports

import "math"

var validTransitions = map[string]map[string]bool{
	"submitted": {
		"under_review": true,
		"verified":     true,
		"rejected":     true,
	},
	"under_review": {
		"verified": true,
		"rejected": true,
	},
	"verified": {
		"forwarded_to_authority": true,
		"in_progress":            true,
		"resolved":               true,
		"rejected":               true,
	},
	"forwarded_to_authority": {
		"in_progress": true,
		"resolved":    true,
		"rejected":    true,
	},
	"in_progress": {
		"resolved": true,
		"rejected": true,
	},
	"rejected": {
		"under_review": true,
	},
}

func ValidateTransition(from, to string) bool {
	if from == to {
		return false
	}
	nexts, ok := validTransitions[from]
	if !ok {
		return false
	}
	return nexts[to]
}

func AllowedNextStatuses(from string) []string {
	nexts, ok := validTransitions[from]
	if !ok {
		return []string{}
	}
	out := make([]string, 0, len(nexts))
	for k := range nexts {
		out = append(out, k)
	}
	return out
}

func HaversineMeters(lat1, lon1, lat2, lon2 float64) float64 {
	const earthRadius = 6371000.0
	dLat := (lat2 - lat1) * math.Pi / 180.0
	dLon := (lon2 - lon1) * math.Pi / 180.0
	a := math.Sin(dLat/2)*math.Sin(dLat/2) +
		math.Cos(lat1*math.Pi/180.0)*math.Cos(lat2*math.Pi/180.0)*
			math.Sin(dLon/2)*math.Sin(dLon/2)
	c := 2 * math.Atan2(math.Sqrt(a), math.Sqrt(1-a))
	return earthRadius * c
}
