package api

import (
	"errors"
	"log"
	"net/http"

	"github.com/anishgowda21/code-forge/server/internal/database"
	"golang.org/x/crypto/bcrypt"
)

func hashPassword(password string) (string, error) {
	p := []byte(password)

	hash, err := bcrypt.GenerateFromPassword(p, bcrypt.DefaultCost)

	if err != nil {
		return "", err
	}

	return string(hash), nil
}

func verifyPassword(password, hash string) bool {
	err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))

	if err == nil {
		return true
	}

	return false
}

func (s *server) authenticate(r *http.Request) (string, bool) {
	username, password, ok := r.BasicAuth()

	if !ok {
		return "", false
	}

	stored, err := database.GetPasswordHash(r.Context(), s.db, username)

	if err != nil {
		if !errors.Is(err, database.ErrNotFound) {
			log.Printf("auth: get hash: %v", err)
		}
		return "", false
	}

	if !verifyPassword(password, stored) {
		return "", false
	}

	return username, true
}
