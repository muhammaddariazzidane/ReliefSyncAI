package models

import "time"

// DisasterReport mewakili skema data di PostgreSQL
// query := `INSERT INTO reports (
//     reporter_name, latitude, longitude, image_url,
//     disaster_type, risk_level, confidence_score,
//     description, recommendations, image_analysis,
//     elevation, distance_from_water
// ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`
type DisasterReport struct {
	ID                int       `json:"id"`
	ReporterName      string    `json:"reporter_name"`
	Latitude          string    `json:"latitude"`
	Longitude         string    `json:"longitude"`
	ImageURL          string    `json:"image_url"`
	DisasterType      string    `json:"disaster_type"`
	RiskLevel         string    `json:"risk_level"`
	ConfidenceScore   float64   `json:"confidence_score"`
	Description       string    `json:"description"`
	Recommendations   []string  `json:"recommendations"`
	ImageAnalysis     string    `json:"image_analysis"`
	Elevation         float64   `json:"elevation"`
	DistanceFromWater float64   `json:"distance_from_water"`
	CreatedAt         time.Time `json:"created_at"`
}
