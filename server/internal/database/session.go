package database

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"
)

var ErrTokenConflict = errors.New("token exists")

func CreateSession(ctx context.Context, db *sql.DB, userID, tokenHash, expiresAt string) error {

	_, err := db.ExecContext(ctx,
		`INSERT INTO sessions (token_hash,user_id,expires_at) VALUES(?,?,?)`,
		tokenHash, userID, expiresAt)

	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE constraint failed") {
			return ErrTokenConflict
		}
		return err
	}

	return nil
}

func GetSessionUser(ctx context.Context, db *sql.DB, tokenHash string) (User, error) {
	var user User

	now := time.Now().UTC().Format(time.RFC3339)
	query := `SELECT u.id,u.username,u.created_at 
			FROM sessions s JOIN users u ON s.user_id = u.id 
			WHERE s.token_hash = ? AND s.expires_at > ?`

	err := db.QueryRowContext(ctx, query, tokenHash, now).Scan(&user.ID, &user.Username, &user.CreatedAt)

	if errors.Is(err, sql.ErrNoRows) {
		return User{}, ErrNotFound
	}

	if err != nil {
		return User{}, err
	}

	return user, nil
}

func DeleteSession(ctx context.Context, db *sql.DB, tokenHash string) error {
	_, err := db.ExecContext(ctx, `DELETE FROM sessions WHERE token_hash = ?`, tokenHash)

	return err
}
