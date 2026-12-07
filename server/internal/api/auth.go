package api

import (
	"context"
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

func (s *server) checkCredentials(ctx context.Context, username, password string) (database.User, bool) {
	user, stored, err := database.GetUserWithHash(ctx, s.db, username)
	if err != nil {
		if !errors.Is(err, database.ErrNotFound) {
			log.Printf("auth: get hash: %v", err)
		}
		return database.User{}, false
	}

	if !verifyPassword(password, stored) {
		return database.User{}, false
	}
	return user, true
}

func (s *server) authenticate(r *http.Request) (string, bool) {
	username, password, ok := r.BasicAuth()
	if !ok {
		return "", false
	}
	user, ok := s.checkCredentials(r.Context(), username, password)
	return user.Username, ok
}

func (s *server) currentUser(r *http.Request) (database.User, bool) {
	cookie, err := r.Cookie(sessionCookieName)
	if err != nil {
		return database.User{}, false
	}

	user, err := database.GetSessionUser(r.Context(), s.db, hashToken(cookie.Value))

	if err != nil {
		if !errors.Is(err, database.ErrNotFound) {
			log.Printf("current user: %v", err)
		}
		return database.User{}, false
	}

	return user, true
}
