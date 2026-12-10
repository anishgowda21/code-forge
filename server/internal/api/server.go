package api

import (
	"database/sql"
	"net/http"
	"net/url"
	"strings"

	"github.com/anishgowda21/code-forge/server/internal/web"
)

type server struct {
	gitPath  string
	repoPath string
	db       *sql.DB
	gitSem   chan struct{}
}

func healthCheck(w http.ResponseWriter, r *http.Request) {
	w.WriteHeader(http.StatusOK)
	w.Write([]byte("ok"))
}

func NewServer(db *sql.DB, gitPath, repoPath string) http.Handler {
	s := &server{db: db, gitPath: gitPath, repoPath: repoPath, gitSem: make(chan struct{}, 10)}
	mux := http.NewServeMux()
	mux.HandleFunc("/healthz", healthCheck)

	// auth
	mux.HandleFunc("POST /api/users", s.signUpHandler)
	mux.HandleFunc("POST /api/login", s.loginHandler)
	mux.HandleFunc("POST /api/logout", s.logoutHandler)
	mux.HandleFunc("GET /api/me", s.meHandler)

	// users & repos
	mux.HandleFunc("POST /api/users/{username}/repos", s.createNewRepoHandler)
	mux.HandleFunc("GET /api/users/{username}", s.getUserHandler)
	mux.HandleFunc("GET /api/users/{username}/repos", s.getUserReposHandler)
	mux.HandleFunc("GET /api/users/{username}/repos/{repo}", s.getUserRepoHandler)
	mux.HandleFunc("GET /api/users/{username}/repos/{repo}/tree", s.getRepoDirectoryTree)
	mux.HandleFunc("GET /api/users/{username}/repos/{repo}/blob", s.getRepoBlob)
	mux.HandleFunc("GET /api/users/{username}/repos/{repo}/commits", s.getRepoCommitHistory)

	// git (clone/push)
	mux.HandleFunc("/{username}/{repo}/{rest...}", s.gitHTTPHandler)

	staticHandler := web.Handler()
	mux.Handle("/", staticHandler)
	return withCORS(staticFirst(mux, staticHandler))
}

func staticFirst(mux, static http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/assets/") {
			static.ServeHTTP(w, r)
			return
		}
		mux.ServeHTTP(w, r)
	})
}

func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if origin := r.Header.Get("Origin"); isLocalOrigin(origin) {
			h := w.Header()
			h.Set("Access-Control-Allow-Origin", origin)
			h.Set("Access-Control-Allow-Credentials", "true")
			h.Set("Vary", "Origin")

			if r.Method == http.MethodOptions {
				h.Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
				h.Set("Access-Control-Allow-Headers", "Content-Type")
				w.WriteHeader(http.StatusNoContent)
				return
			}
		}
		next.ServeHTTP(w, r)
	})
}

func isLocalOrigin(origin string) bool {
	u, err := url.Parse(origin)
	if err != nil {
		return false
	}
	host := u.Hostname()
	return host == "localhost" || host == "127.0.0.1"
}
