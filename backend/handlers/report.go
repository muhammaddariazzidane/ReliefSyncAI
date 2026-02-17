package report

import (
	"database/sql"
	"fmt"
	"io"
	"net/http"
	"os"
	MODEL "relief-sync-ai/models"
	"relief-sync-ai/package/ai"
	"relief-sync-ai/utils"
	"time"

	"github.com/lib/pq"
	"github.com/rs/zerolog"
)

type ReportHandler struct {
	DB              *sql.DB
	Logger          zerolog.Logger
	AIService       *ai.HuggingFaceService
	AIGeminiService *ai.GeminiService
}

func (h *ReportHandler) GetReports(w http.ResponseWriter, r *http.Request) {
	db := h.DB
	logger := h.Logger

	rows, err := db.Query("SELECT id, reporter_name, latitude, longitude, image_url, disaster_type, risk_level, confidence_score, description, recommendations, image_analysis, elevation, distance_from_water, created_at FROM reports ORDER BY created_at DESC")
	if err != nil {
		logger.Error().Err(err).Msg("Gagal query laporan")
		utils.ResponseError(w, http.StatusInternalServerError, "Gagal mengambil laporan: "+err.Error())
		return
	}
	defer rows.Close()

	var reports []MODEL.DisasterReport
	for rows.Next() {
		var rep MODEL.DisasterReport
		err := rows.Scan(&rep.ID, &rep.ReporterName, &rep.Latitude, &rep.Longitude, &rep.ImageURL, &rep.DisasterType, &rep.RiskLevel, &rep.ConfidenceScore, &rep.Description, pq.Array(&rep.Recommendations), &rep.ImageAnalysis, &rep.Elevation, &rep.DistanceFromWater, &rep.CreatedAt)
		if err != nil {
			logger.Error().Err(err).Msg("Gagal scan laporan")
			utils.ResponseError(w, http.StatusInternalServerError, "Gagal memproses laporan: "+err.Error())
			return
		}
		reports = append(reports, rep)
	}

	utils.ResponseSuccess(w, http.StatusOK, "Laporan berhasil diambil", reports)
}

func (h *ReportHandler) CreateReport(w http.ResponseWriter, r *http.Request) {
	db := h.DB
	logger := h.Logger
	// 1. Batasi ukuran file (misal: 5MB)
	r.ParseMultipartForm(5 << 20)

	// 2. Ambil data teks dari form
	name := r.FormValue("reporter_name")
	lat := r.FormValue("latitude")
	long := r.FormValue("longitude")

	// 3. Ambil file gambar
	file, handler, err := r.FormFile("image")
	if err != nil {
		logger.Error().Err(err).Msg("Gagal ambil file gambar")
		utils.ResponseError(w, http.StatusBadRequest, "Gagal mengambil gambar: "+err.Error())
		return
	}
	defer file.Close()

	// 4. Buat nama file unik (pake timestamp)
	fileName := fmt.Sprintf("%d-%s", time.Now().Unix(), handler.Filename)
	filePath := "./uploads/" + fileName

	// 5. Simpan file ke folder lokal /uploads
	dst, err := os.Create(filePath)
	if err != nil {
		logger.Error().Err(err).Msg("Gagal simpan gambar di server")
		utils.ResponseError(w, http.StatusInternalServerError, "Gagal simpan gambar di server: "+err.Error())
		return
	}
	defer dst.Close()

	if _, err := io.Copy(dst, file); err != nil {
		logger.Error().Err(err).Msg("Gagal copy gambar ke server")
		utils.ResponseError(w, http.StatusInternalServerError, "Gagal copy gambar: "+err.Error())
		return
	}

	// 6. Panggil AI
	analysis, err := h.AIGeminiService.CallGeminiAI(filePath)
	if err != nil {
		logger.Error().Err(err).Msg("Gagal analisis AI")
		utils.ResponseError(w, http.StatusInternalServerError, "Analisis AI gagal")
		return
	}

	// 7. Simpan data ke Database
	query := `INSERT INTO reports (
    reporter_name, latitude, longitude, image_url,
    disaster_type, risk_level, confidence_score,
    description, recommendations, image_analysis,
    elevation, distance_from_water
) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`

	_, err = db.Exec(query,
		name, lat, long, filePath,
		analysis.TypeOfDisaster, analysis.RiskLevel, analysis.Confidence,
		analysis.Description, pq.Array(analysis.Recommendations), analysis.ImageAnalysis,
		analysis.Elevation, analysis.DistanceFromWater,
	)
	if err != nil {
		logger.Error().Err(err).Msg("Gagal simpan laporan ke DB")
		utils.ResponseError(w, http.StatusInternalServerError, "Gagal simpan ke DB: "+err.Error())
		return
	}

	// 8. Berikan Response Akhir
	utils.ResponseSuccess(w, http.StatusCreated, "Laporan berhasil diunggah", map[string]interface{}{
		"image_url": filePath,
		"analysis":  analysis,
	})
}
