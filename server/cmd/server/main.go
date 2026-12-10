package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"time"

	"github.com/anishgowda21/code-forge/server/internal/api"
	"github.com/anishgowda21/code-forge/server/internal/database"
)

func getGitBin() string {
	gitPath, err := exec.LookPath("git")

	if err != nil {
		log.Fatal("error while getting git path" + err.Error())
	}

	if gitPath == "" {
		log.Fatal("git not available")
	}

	return gitPath
}

func getStartupEnv() (port, dataDirPath string) {
	port = os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	dataDirPath = os.Getenv("DATA_DIR")
	if dataDirPath == "" {
		dataDirPath = "./data"
	}

	return port, dataDirPath
}

func createDataDir(path string) (dbPath, repoPath string, err error) {
	dbPath = filepath.Join(path, "db")
	err = os.MkdirAll(dbPath, 0755)
	if err != nil {
		return "", "", err
	}

	repoPath = filepath.Join(path, "repo")
	err = os.MkdirAll(repoPath, 0755)
	if err != nil {
		return "", "", err
	}

	return dbPath, repoPath, nil
}

func preStartupCheck() (port, gitPath, dbPath, repoPath string) {
	port, dataDirPath := getStartupEnv()
	log.Printf("Port configured to: %s", port)
	log.Printf("Data folder configured to: %s", dataDirPath)
	dbPath, repoPath, err := createDataDir(dataDirPath)
	if err != nil {
		log.Fatal(err)
	}
	gitPath = getGitBin()
	return port, gitPath, dbPath, repoPath
}

func main() {
	port, gitPath, dbPath, repoPath := preStartupCheck()
	db, err := database.OpenDB(dbPath)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	mux := api.NewServer(db, gitPath, repoPath)

	addr := fmt.Sprintf("127.0.0.1:%s", port)

	srv := &http.Server{
		Addr:              addr,
		Handler:           mux,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	log.Printf("listening on %s", addr)
	log.Fatal(srv.ListenAndServe())
}
