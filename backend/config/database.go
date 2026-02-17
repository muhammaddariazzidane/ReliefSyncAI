package database

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"time"

	"github.com/rs/zerolog"
)

type DBConfig struct {
	Logger zerolog.Logger
}

func (config *DBConfig) ConnectToPgSQL() *sql.DB {
	logger := config.Logger
	var err error
	dsn := fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
		os.Getenv("DB_HOST"), os.Getenv("DB_PORT"), os.Getenv("DB_USER"), os.Getenv("DB_PASSWORD"), os.Getenv("DB_NAME"))

	db, err := sql.Open("postgres", dsn)
	if err != nil {
		log.Fatal(err)
	}
	db.SetMaxOpenConns(50)
	db.SetMaxIdleConns(25)
	db.SetConnMaxLifetime(time.Hour)

	err = db.Ping()
	if err != nil {
		logger.Fatal().Err(err).Msg("Database gak konek")
	}

	logger.Info().Msg("Database connected successfully")
	return db
}
