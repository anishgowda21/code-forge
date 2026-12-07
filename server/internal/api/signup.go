package api

import (
	"encoding/json/v2"
	"errors"
	"log"
	"net/http"
	"time"

	"github.com/anishgowda21/code-forge/server/internal/database"
)

type signUpRequest struct {
	Username string `json:"username"`
	Password string `json:"password"`
}

const sessionCookieName = "session_id"

func (s *server) signUpHandler(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, 4<<10)

	var req signUpRequest
	if err := json.UnmarshalRead(r.Body, &req, json.RejectUnknownMembers(true)); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON")
		return
	}

	if err := validateUsername(req.Username); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	if err := validatePassword(req.Password); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	hash, err := hashPassword(req.Password)

	if err != nil {
		log.Printf("signup: hash: %v", err)
		writeError(w, http.StatusInternalServerError, "internal error")
		return
	}

	newUser, err := database.CreateUser(r.Context(), s.db, req.Username, hash)

	switch {
	case errors.Is(err, database.ErrExists):
		writeError(w, http.StatusConflict, "username already taken")
		return
	case err != nil:
		log.Printf("signup: error: %v", err)
		writeError(w, http.StatusInternalServerError, "internal error")
		return
	}

	writeJson(w, http.StatusCreated, newUser)
}

func (s *server) loginHandler(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, 4<<10)
	var req signUpRequest
	if err := json.UnmarshalRead(r.Body, &req, json.RejectUnknownMembers(true)); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON")
		return
	}

	if err := validateUsername(req.Username); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	if req.Password == "" {
		writeError(w, http.StatusBadRequest, "invalid request")
		return
	}

	user, ok := s.checkCredentials(r.Context(), req.Username, req.Password)

	if !ok {
		writeError(w, http.StatusUnauthorized, "invalid username or password")
		return
	}

	token, err := newToken()

	if err != nil {
		log.Printf("user token gen: %v\n", err)
		writeError(w, http.StatusInternalServerError, "internal error")
		return
	}

	tokenHash := hashToken(token)
	expiresAt := time.Now().UTC().Add(sessionTTL)

	if err := database.CreateSession(r.Context(), s.db, user.ID, tokenHash, expiresAt.Format(time.RFC3339)); err != nil {
		log.Printf("user session create: %v\n", err)
		writeError(w, http.StatusInternalServerError, "internal error")
		return
	}

	cookie := sessionCookie(token, expiresAt)

	http.SetCookie(w, cookie)
	writeJson(w, http.StatusOK, user)
}

func (s *server) logoutHandler(w http.ResponseWriter, r *http.Request) {
	cookie, err := r.Cookie(sessionCookieName)

	if err != nil {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	err = database.DeleteSession(r.Context(), s.db, hashToken(cookie.Value))
	if err != nil {
		log.Printf("delete session %v", err)
	}

	c := sessionCookie("", time.Unix(0, 0))
	c.MaxAge = -1
	http.SetCookie(w, c)
	w.WriteHeader(http.StatusNoContent)
}
