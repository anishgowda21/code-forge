package api

import (
	"context"
	"encoding/json/v2"
	"errors"
	"log"
	"net/http"
	"net/http/cgi"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/anishgowda21/code-forge/server/internal/database"
	"github.com/anishgowda21/code-forge/server/internal/git"
)

var ErrInvalidQueryParam = errors.New("invalid query parameter")

type RepoRequest struct {
	Name string `json:"name"`
}

type RepoInfo struct {
	database.Repo
	git.RepoSummary
}

func (s *server) createNewRepoHandler(w http.ResponseWriter, r *http.Request) {

	user, ok := s.currentUser(r)

	if !ok {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	username := r.PathValue("username")

	if user.Username != username {
		writeError(w, http.StatusForbidden, "forbidden")
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, 4<<10)

	var req RepoRequest

	if err := json.UnmarshalRead(r.Body, &req, json.RejectUnknownMembers(true)); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}

	if err := validateRepoName(req.Name); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	var repoCreated bool
	userRepoDir := filepath.Join(s.repoPath, user.Username)
	repo, err := database.CreateNewRepo(r.Context(),
		s.db, user, req.Name,
		func() error {
			if err := os.MkdirAll(userRepoDir, 0755); err != nil {
				return err
			}

			ctx, cancel := context.WithTimeout(r.Context(), 10*time.Second)
			defer cancel()
			if err := git.InitBareRepo(ctx, userRepoDir, req.Name); err != nil {
				return err
			}
			repoCreated = true
			return nil
		})

	switch {
	case errors.Is(err, database.ErrRepoExists):
		writeError(w, http.StatusConflict, err.Error())
		return
	case errors.Is(err, git.ErrRepoDirExists):
		log.Printf("repo: orphan dir for %s/%s", user.Username, req.Name)
		writeError(w, http.StatusConflict, err.Error())
		return
	case err != nil:
		log.Printf("repo: create error: %v", err)
		if repoCreated {
			git.CleanUpRepo(userRepoDir, req.Name)
		}
		writeError(w, http.StatusInternalServerError, "internal error")
		return
	}

	writeJson(w, http.StatusCreated, repo)
}

func (s *server) getUserReposHandler(w http.ResponseWriter, r *http.Request) {
	queryParams := r.URL.Query()

	username := r.PathValue("username")
	if err := validateUsername(username); err != nil {
		writeError(w, http.StatusNotFound, "not found")
		return
	}
	limitStr := queryParams.Get("limit")
	if limitStr == "" {
		limitStr = "20"
	}
	offsetStr := queryParams.Get("offset")
	if offsetStr == "" {
		offsetStr = "0"
	}

	limit, offset, err := validatePagParama(limitStr, offsetStr)

	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	user, err := database.FindByUsername(r.Context(), s.db, username)

	switch {
	case errors.Is(err, database.ErrNotFound):
		writeError(w, http.StatusNotFound, err.Error())
		return
	case err != nil:
		log.Printf("user get: %v", err)
		writeError(w, http.StatusInternalServerError, "internal error")
		return
	}

	repos, err := database.GetUserRepos(r.Context(), s.db, user, limit, offset)

	if err != nil {
		log.Printf("get user repos: %v", err)
		writeError(w, http.StatusInternalServerError, "internal error")
		return
	}

	w.Header().Set("Cache-Control", "no-store")
	writeJson(w, http.StatusOK, repos)
}

func (s *server) getUserRepoHandler(w http.ResponseWriter, r *http.Request) {
	username := r.PathValue("username")
	repoName := r.PathValue("repo")

	if err := validateUsername(username); err != nil {
		writeError(w, http.StatusNotFound, "not found")
		return
	}

	if err := validateRepoName(repoName); err != nil {
		writeError(w, http.StatusNotFound, "not found")
		return
	}

	repo, err := database.GetUserRepo(r.Context(), s.db, repoName, username)

	switch {
	case errors.Is(err, database.ErrNotFound):
		writeError(w, http.StatusNotFound, err.Error())
		return
	case err != nil:
		log.Printf("user repo get: %v", err)
		writeError(w, http.StatusInternalServerError, "internal error")
		return
	}

	repoPath := filepath.Join(s.repoPath, repo.Owner, repo.Name+".git")
	repoSummary, err := git.GetRepoSummary(r.Context(), repoPath)

	switch {
	case errors.Is(err, git.ErrRepoNotExists):
		log.Printf("repo %s/%s missing on disk: %v", repo.Owner, repo.Name, err)
		writeError(w, http.StatusInternalServerError, "internal error")
		return
	case err != nil:
		log.Printf("repo summary get: %v", err)
		writeError(w, http.StatusInternalServerError, "internal error")
		return
	}

	writeJson(w, http.StatusOK, RepoInfo{repo, repoSummary})
}

func (s *server) getRepoDirectoryTree(w http.ResponseWriter, r *http.Request) {
	queryParams := r.URL.Query()

	username := r.PathValue("username")
	repoName := r.PathValue("repo")
	refName := queryParams.Get("ref")
	dirPath := queryParams.Get("path")

	if dirPath != "/" {
		dirPath = strings.TrimSuffix(dirPath, "/")
	}

	if err := validateUsername(username); err != nil {
		writeError(w, http.StatusNotFound, "not found")
		return
	}

	if err := validateRepoName(repoName); err != nil {
		writeError(w, http.StatusNotFound, "not found")
		return
	}

	if err := validatePath(dirPath); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	if err := validateRef(refName); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	repo, err := database.GetUserRepo(r.Context(), s.db, repoName, username)

	switch {
	case errors.Is(err, database.ErrNotFound):
		writeError(w, http.StatusNotFound, err.Error())
		return
	case err != nil:
		log.Printf("user repo get: %v", err)
		writeError(w, http.StatusInternalServerError, "internal error")
		return
	}

	repoPath := filepath.Join(s.repoPath, repo.Owner, repo.Name+".git")
	resp, err := git.GetRefDirectory(r.Context(), repoPath, refName, dirPath)

	if err != nil {
		switch {
		case errors.Is(err, git.ErrPathNotExists), errors.Is(err, git.ErrRefNotExists):
			writeError(w, http.StatusNotFound, err.Error())
		case errors.Is(err, git.ErrNotADirectory):
			writeError(w, http.StatusBadRequest, err.Error())
		case errors.Is(err, git.ErrRepoNotExists):
			log.Printf("repo %s/%s missing on disk: %v", repo.Owner, repo.Name, err)
			writeError(w, http.StatusInternalServerError, "internal error")
		default:
			log.Printf("repo dir tree get: %v", err)
			writeError(w, http.StatusInternalServerError, "internal error")
		}
		return
	}

	writeJson(w, http.StatusOK, resp)
}

func (s *server) getRepoBlob(w http.ResponseWriter, r *http.Request) {
	queryParams := r.URL.Query()

	username := r.PathValue("username")
	repoName := r.PathValue("repo")
	refName := queryParams.Get("ref")
	filePath := queryParams.Get("path")

	if filePath == "" {
		writeError(w, http.StatusBadRequest, "path requierd")
		return
	}

	if err := validateUsername(username); err != nil {
		writeError(w, http.StatusNotFound, "not found")
		return
	}

	if err := validateRepoName(repoName); err != nil {
		writeError(w, http.StatusNotFound, "not found")
		return
	}

	if err := validatePath(filePath); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	if err := validateRef(refName); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	repo, err := database.GetUserRepo(r.Context(), s.db, repoName, username)

	switch {
	case errors.Is(err, database.ErrNotFound):
		writeError(w, http.StatusNotFound, err.Error())
		return
	case err != nil:
		log.Printf("user repo get: %v", err)
		writeError(w, http.StatusInternalServerError, "internal error")
		return
	}

	repoPath := filepath.Join(s.repoPath, repo.Owner, repo.Name+".git")
	resp, err := git.GetBlobInfo(r.Context(), repoPath, refName, filePath)

	if err != nil {
		switch {
		case errors.Is(err, git.ErrPathNotExists), errors.Is(err, git.ErrRefNotExists):
			writeError(w, http.StatusNotFound, err.Error())
		case errors.Is(err, git.ErrNotAFile):
			writeError(w, http.StatusBadRequest, err.Error())
		case errors.Is(err, git.ErrRepoNotExists):
			log.Printf("repo %s/%s missing on disk: %v", repo.Owner, repo.Name, err)
			writeError(w, http.StatusInternalServerError, "internal error")
		default:
			log.Printf("repo dir tree get: %v", err)
			writeError(w, http.StatusInternalServerError, "internal error")
		}
		return
	}

	writeJson(w, http.StatusOK, resp)
}

func (s *server) getRepoCommitHistory(w http.ResponseWriter, r *http.Request) {
	queryParams := r.URL.Query()

	username := r.PathValue("username")
	repoName := r.PathValue("repo")
	refName := queryParams.Get("ref")
	filePath := queryParams.Get("path")
	limitStr := queryParams.Get("limit")
	offsetStr := queryParams.Get("offset")

	if err := validateUsername(username); err != nil {
		writeError(w, http.StatusNotFound, "not found")
		return
	}

	if err := validateRepoName(repoName); err != nil {
		writeError(w, http.StatusNotFound, "not found")
		return
	}

	if err := validatePath(filePath); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	if err := validateRef(refName); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	if limitStr == "" {
		limitStr = "20"
	}

	if offsetStr == "" {
		offsetStr = "0"
	}

	limit, offset, err := validatePagParama(limitStr, offsetStr)

	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	repo, err := database.GetUserRepo(r.Context(), s.db, repoName, username)

	switch {
	case errors.Is(err, database.ErrNotFound):
		writeError(w, http.StatusNotFound, err.Error())
		return
	case err != nil:
		log.Printf("user repo get: %v", err)
		writeError(w, http.StatusInternalServerError, "internal error")
		return
	}

	repoPath := filepath.Join(s.repoPath, repo.Owner, repo.Name+".git")

	hist, err := git.GetCommitHistory(r.Context(), repoPath, refName, filePath, limit, offset)

	if err != nil {
		switch {
		case errors.Is(err, git.ErrRefNotExists):
			writeError(w, http.StatusNotFound, err.Error())
		case errors.Is(err, git.ErrRepoNotExists):
			log.Printf("repo %s/%s missing on disk: %v", repo.Owner, repo.Name, err)
			writeError(w, http.StatusInternalServerError, "internal error")
		default:
			log.Printf("repo dir tree get: %v", err)
			writeError(w, http.StatusInternalServerError, "internal error")
		}
		return
	}

	writeJson(w, http.StatusOK, hist)
}

func (s *server) gitHTTPHandler(w http.ResponseWriter, r *http.Request) {
	repoName, ok := strings.CutSuffix(r.PathValue("repo"), ".git")
	if !ok {
		writeError(w, http.StatusNotFound, "not found")
		return
	}

	rest := r.PathValue("rest")
	svc := r.URL.Query().Get("service")

	allowed := false
	isPush := false

	switch {
	case r.Method == http.MethodGet && rest == "info/refs":
		allowed = svc == "git-upload-pack" || svc == "git-receive-pack"
		isPush = svc == "git-receive-pack"

	case r.Method == http.MethodPost && rest == "git-upload-pack":
		allowed = true

	case r.Method == http.MethodPost && rest == "git-receive-pack":
		allowed = true
		isPush = true
	}

	if !allowed {
		writeError(w, http.StatusNotFound, "not found")
		return
	}

	username := r.PathValue("username")

	if err := validateUsername(username); err != nil {
		writeError(w, http.StatusNotFound, "not found")
		return
	}

	if err := validateRepoName(repoName); err != nil {
		writeError(w, http.StatusNotFound, "not found")
		return
	}

	var authUser string
	if isPush {
		var ok bool
		authUser, ok = s.authenticate(r)
		if !ok {
			w.Header().Set("WWW-Authenticate", `Basic realm="code-forge"`)
			writeError(w, http.StatusUnauthorized, "authentication required")
			return
		}

		if authUser != username {
			writeError(w, http.StatusForbidden, "you can only push to your own repositories")
			return
		}
	}

	repo, err := database.GetUserRepo(r.Context(), s.db, repoName, username)

	switch {
	case errors.Is(err, database.ErrNotFound):
		writeError(w, http.StatusNotFound, err.Error())
		return
	case err != nil:
		log.Printf("user repo get: %v", err)
		writeError(w, http.StatusInternalServerError, "internal error")
		return
	}

	select {
	case s.gitSem <- struct{}{}:
		defer func() { <-s.gitSem }()
	default:
		w.Header().Set("Retry-After", "5")
		writeError(w, http.StatusServiceUnavailable, "server busy, try again later")
		return
	}

	maxBody := int64(4 << 20)
	env := []string{
		"GIT_PROJECT_ROOT=" + s.repoPath,
		"GIT_HTTP_EXPORT_ALL=1",
	}
	if isPush {
		maxBody = 100 << 20
		env = append(env, "REMOTE_USER="+authUser)
	}

	r.Body = http.MaxBytesReader(w, r.Body, maxBody)
	h := &cgi.Handler{
		Path: s.gitPath,
		Args: []string{"http-backend"},
		Env:  env,
	}

	h.ServeHTTP(w, r)
	if isPush && r.Method == http.MethodPost {
		ctx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), 10*time.Second)
		defer cancel()

		repoPath := filepath.Join(s.repoPath, repo.Owner, repo.Name+".git")
		if err := git.EnsureValidHead(ctx, repoPath); err != nil {
			log.Printf("set default ref: %v", err)
		}
	}

}
