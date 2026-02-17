package main

import (
	"database/sql"
	"log"
	"net/http"
	"os"

	json "github.com/goccy/go-json"

	DATABASE "relief-sync-ai/config"
	report "relief-sync-ai/handlers"
	CORS "relief-sync-ai/middlewares"
	"relief-sync-ai/package/ai"
	"relief-sync-ai/utils"
	UTILS "relief-sync-ai/utils"

	"github.com/gorilla/mux"
	"github.com/joho/godotenv"
	_ "github.com/lib/pq"
)

var db *sql.DB

func main() {
	UTILS.InitLogger()
	// 1. Load Environment Variables
	err := godotenv.Load()
	if err != nil {
		UTILS.Logger.Fatal().Err(err).Msg("Error loading .env file")
	}

	// 2. Database Connection
	config := &DATABASE.DBConfig{Logger: UTILS.Logger}
	db = config.ConnectToPgSQL()
	defer db.Close()

	aiService := &ai.HuggingFaceService{Logger: UTILS.Logger}
	aiGeminiService := &ai.GeminiService{Logger: UTILS.Logger}

	reportHandler := &report.ReportHandler{
		DB:              db,
		Logger:          utils.Logger,
		AIService:       aiService,
		AIGeminiService: aiGeminiService,
	}

	// 3. Router Setup
	r := mux.NewRouter()
	r.Use(CORS.EnableCORS)

	// Middleware logging sederhana
	r.Use(func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			UTILS.Logger.Info().Msgf("%s %s %s", r.Method, r.RequestURI, r.RemoteAddr)
			next.ServeHTTP(w, r)
		})
	})
	
	r.Use(func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			defer func() {
				if err := recover(); err != nil {
					UTILS.Logger.Error().Interface("panic", err).Msg("ADA PANIC TERDETEKSI!")
					http.Error(w, "Internal Server Error", 500)
				}
			}()
			next.ServeHTTP(w, r)
		})
	})
	// Routes
	r.HandleFunc("/api/reports", reportHandler.GetReports).Methods("GET")
	r.HandleFunc("/api/reports", reportHandler.CreateReport).Methods("POST")
	r.HandleFunc("/api/health", HealthCheck).Methods("GET")
	r.PathPrefix("/uploads/").Handler(http.StripPrefix("/uploads/", http.FileServer(http.Dir("./uploads"))))

	// 4. Start Server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	UTILS.Logger.Info().Msgf("ReliefSync AI Backend jalan di port %s...", port)
	log.Fatal(http.ListenAndServe(":"+port, r))
}

// --- HANDLERS ---
func HealthCheck(w http.ResponseWriter, r *http.Request) {
	json.NewEncoder(w).Encode(map[string]bool{"status": true})
}
