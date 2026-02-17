package ai

import (
	"context"
	"os"
	"strings"

	json "github.com/goccy/go-json"
	"github.com/rs/zerolog"

	"google.golang.org/genai"
)

type AIAnalysis struct {
	RiskLevel         string   `json:"risk_level"`
	Description       string   `json:"description"`
	Recommendations   []string `json:"recommendations"`
	Elevation         float64  `json:"elevation"`
	DistanceFromWater float64  `json:"distance_from_water"`
	ImageAnalysis     string   `json:"image_analysis"`
	TypeOfDisaster    string   `json:"type_of_disaster,omitempty"`
	Confidence        float64  `json:"confidence,omitempty"`
}

type GeminiService struct {
	Logger zerolog.Logger
}

func (h *GeminiService) CallGeminiAI(filePath string) (*AIAnalysis, error) {
	logger := h.Logger
	ctx := context.Background()

	cfg := &genai.ClientConfig{
		APIKey:  os.Getenv("GEMINI_API_KEY"),
		Backend: genai.BackendGeminiAPI,
	}

	client, err := genai.NewClient(ctx, cfg)
	if err != nil {
		return nil, err
	}

	imgData, err := os.ReadFile(filePath)
	if err != nil {
		return nil, err
	}

	parts := []*genai.Part{
		genai.NewPartFromBytes(imgData, "image/jpeg"),
		genai.NewPartFromText(`Analisis gambar ini untuk penilaian risiko bencana.
		Kamu HARUS memberikan output dalam format JSON murni tanpa teks penjelasan di luar JSON.
		Gunakan struktur berikut:
		{
			"risk_level": "Low/Medium/High/Very High",
			"description": "deskripsi singkat kerusakan",
			"recommendations": ["rekomendasi 1", "rekomendasi 2"],
			"elevation": 5.0,
			"distance_from_water": 10.0,
			"image_analysis": "penjelasan mendalam apa yang dilihat",
			"type_of_disaster": "flood/landslide/earthquake/tsunami/other"
			"confidence": 0.85
		}

		Penting: Pastikan field elevation dan distance_from_water hanya berupa angka (float) tanpa satuan meter di dalamnya.
		Jika gambar tidak menunjukkan indikasi bencana, set type_of_disaster menjadi 'normal' dan risk_level menjadi 'Low'.`)}

	contents := []*genai.Content{
		genai.NewContentFromParts(parts, genai.RoleUser),
	}

	result, err := client.Models.GenerateContent(
		ctx,
		"gemini-3-flash-preview",
		contents,
		nil,
	)
	if err != nil {
		return nil, err
	}
	rawResponse := result.Text()

	// Hapus blok markdown jika ada
	cleanJSON := strings.TrimSpace(rawResponse)
	if strings.HasPrefix(cleanJSON, "```json") {
		cleanJSON = strings.TrimPrefix(cleanJSON, "```json")
	} else if strings.HasPrefix(cleanJSON, "```") {
		cleanJSON = strings.TrimPrefix(cleanJSON, "```")
	}
	cleanJSON = strings.TrimSuffix(cleanJSON, "```")
	cleanJSON = strings.TrimSpace(cleanJSON)

	var analysis AIAnalysis
	err = json.Unmarshal([]byte(cleanJSON), &analysis)
	if err != nil {
		logger.Error().Err(err).Msgf("Gagal parsing JSON dari Gemini: %s", cleanJSON)
		return nil, err
	}

	return &analysis, nil
}
