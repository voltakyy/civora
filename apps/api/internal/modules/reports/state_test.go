package reports

import "testing"

func TestValidateTransition(t *testing.T) {
	cases := []struct {
		from string
		to   string
		want bool
	}{
		{"submitted", "under_review", true},
		{"submitted", "verified", true},
		{"submitted", "resolved", false},
		{"verified", "forwarded_to_authority", true},
		{"verified", "in_progress", true},
		{"forwarded_to_authority", "in_progress", true},
		{"in_progress", "resolved", true},
		{"resolved", "in_progress", false},
		{"rejected", "under_review", true},
		{"verified", "verified", false},
	}

	for _, tc := range cases {
		got := ValidateTransition(tc.from, tc.to)
		if got != tc.want {
			t.Errorf("ValidateTransition(%q, %q) = %v, want %v", tc.from, tc.to, got, tc.want)
		}
	}
}

func TestHaversineMeters(t *testing.T) {
	// Identical coordinates should be 0m
	if d := HaversineMeters(-7.0538, 110.4392, -7.0538, 110.4392); d != 0 {
		t.Fatalf("expected 0 meters, got %f", d)
	}
	// ~111m per 0.001 deg latitude
	d := HaversineMeters(-7.0538, 110.4392, -7.0548, 110.4392)
	if d < 100 || d > 125 {
		t.Fatalf("expected ~111m, got %f", d)
	}
}
