package ai

import (
	"bytes"
	"fmt"
	"io"
	"net/http"
	"os"
	"time"

	json "github.com/goccy/go-json"
	"github.com/rs/zerolog"
)

type HuggingFaceService struct {
	Logger zerolog.Logger
}

func (h *HuggingFaceService) CallAIInference(filePath string) (string, float64) {
	logger := h.Logger

	imageBytes, err := os.ReadFile(filePath)
	if err != nil {
		logger.Error().Err(err).Msg("Gagal baca file gambar")
		return "Error Reading File", 0.0
	}

	// Gunakan URL dari dokumentasi terbaru yang kamu kasih
	modelID := "google/vit-base-patch16-224"
	apiURL := "https://router.huggingface.co/hf-inference/models/" + modelID

	req, _ := http.NewRequest("POST", apiURL, bytes.NewBuffer(imageBytes))

	// TAMBAHKAN HEADER INI (Sesuai dokumentasi Python)
	req.Header.Set("Authorization", "Bearer "+os.Getenv("HF_TOKEN"))
	req.Header.Set("Content-Type", "image/jpeg") 

	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		logger.Error().Err(err).Msg("Gagal panggil API Hugging Face")
		return "AI Service Down", 0.0
	}
	defer resp.Body.Close()

	body, _ := io.ReadAll(resp.Body)

	// Debugging: liat apa yang dikasih HF
	logger.Debug().Msgf("Hugging Face Response: %s", string(body))
	logger.Debug().Msgf("Hugging Face Status Code: %d", resp.StatusCode)

	if resp.StatusCode == http.StatusOK {
		var result []struct {
			Label string  `json:"label"`
			Score float64 `json:"score"`
		}
		if err := json.Unmarshal(body, &result); err != nil {
			logger.Error().Err(err).Msgf("Gagal decode JSON dari Hugging Face. Body: %s", string(body))
			return "Parsing Error", 0.0
		}
		if len(result) > 0 {
			return result[0].Label, result[0].Score
		}
	} else if resp.StatusCode == 503 || resp.StatusCode == 202 {
		// Biasanya kalau model baru bangun (Loading)
		logger.Warn().Msgf("Model mungkin sedang loading. Status Code: %d, Response: %s", resp.StatusCode, string(body))
		return "Model Loading, Try Again", 0.0
	} else {
		logger.Error().Msgf("Hugging Face API Error. Status Code: %d, Response: %s", resp.StatusCode, string(body))
		return "AI Error Status " + fmt.Sprint(resp.StatusCode), 0.0
	}

	return "Unknown", 0.0
}
